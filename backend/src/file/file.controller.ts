import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import contentDisposition from "content-disposition";
import { Response } from "express";
import { CreateShareGuard } from "src/share/guard/createShare.guard";
import { ShareOwnerGuard } from "src/share/guard/shareOwner.guard";
import { ShareService } from "src/share/share.service";
import { FileService } from "./file.service";
import { FileSecurityGuard } from "./guard/fileSecurity.guard";
import * as mime from "mime-types";

/**
 * Content types that execute script when a browser renders them inline, and so
 * must never be served inline from this origin: an SVG previewed in place runs
 * with the app's own origin and can read the page and act as the viewer.
 *
 * The response already sets `Content-Security-Policy: sandbox`, but not every
 * client honours it, and without `nosniff` a browser may disregard the
 * declared type and sniff markup out of the bytes anyway.
 */
const TYPES_UNSAFE_TO_INLINE = [
  "image/svg+xml",
  "text/html",
  "text/xml",
  "text/xsl",
  "application/xhtml+xml",
  "application/xml",
  "application/mathml+xml",
];

@Controller("shares/:shareId/files")
export class FileController {
  constructor(
    private fileService: FileService,
    private shareService: ShareService,
  ) {}

  @Post()
  @SkipThrottle()
  @UseGuards(CreateShareGuard, ShareOwnerGuard)
  async create(
    @Query()
    query: {
      id: string;
      name: string;
      chunkIndex: string;
      totalChunks: string;
    },
    @Body() body: string,
    @Param("shareId") shareId: string,
  ) {
    const { id, name, chunkIndex, totalChunks } = query;

    // Data can be empty if the file is empty
    return await this.fileService.create(
      body,
      { index: parseInt(chunkIndex), total: parseInt(totalChunks) },
      { id, name },
      shareId,
    );
  }

  @Get("zip")
  @UseGuards(FileSecurityGuard)
  async getZip(
    @Res({ passthrough: true }) res: Response,
    @Param("shareId") shareId: string,
  ) {
    // The archive may not have been built yet - see ShareService.ensureZip.
    await this.shareService.ensureZip(shareId);

    const zipStream = await this.fileService.getZip(shareId);

    res.set({
      "Content-Type": "application/zip",
      "Content-Disposition": contentDisposition(`${shareId}.zip`),
    });

    return new StreamableFile(zipStream);
  }

  @Get(":fileId")
  @UseGuards(FileSecurityGuard)
  async getFile(
    @Res({ passthrough: true }) res: Response,
    @Param("shareId") shareId: string,
    @Param("fileId") fileId: string,
    @Query("download") download = "true",
  ) {
    const file = await this.fileService.get(shareId, fileId);

    const detectedType =
      mime?.lookup?.(file.metaData.name) || "application/octet-stream";

    // An inline request for one of the scriptable types is downgraded to a
    // download rather than rendered. That does mean SVG previews arrive as a
    // file instead of being displayed - the alternative is stored XSS on the
    // application's own origin, for anyone who can upload to a share.
    const mustNotInline = TYPES_UNSAFE_TO_INLINE.includes(detectedType);
    const inline = download !== "true" && !mustNotInline;

    const headers = {
      "Content-Type": mustNotInline ? "application/octet-stream" : detectedType,
      "Content-Length": file.metaData.size,
      "Content-Security-Policy": "sandbox",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": contentDisposition(
        file.metaData.name,
        inline ? { type: "inline" } : undefined,
      ),
    };

    res.set(headers);

    return new StreamableFile(file.file);
  }

  @Delete(":fileId")
  @SkipThrottle()
  @UseGuards(ShareOwnerGuard)
  async remove(
    @Param("fileId") fileId: string,
    @Param("shareId") shareId: string,
  ) {
    await this.fileService.remove(shareId, fileId);
  }
}
