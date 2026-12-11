import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
// `import sharp = require(...)` rather than a default import: sharp's CommonJS
// entry point is the callable itself with no `.default`, and this project
// compiles with `esModuleInterop: false`, so `import sharp from "sharp"` would
// emit `sharp_1.default` and blow up at runtime.
import sharp from "sharp";

const IMAGES_PATH = "../frontend/public/img";
const PWA_ICON_SIZES = [48, 72, 96, 128, 144, 152, 192, 384, 512];
const LOGO_WIDTH = 900;
const FAVICON_WIDTH = 16;

@Injectable()
export class LogoService {
  async create(file: Buffer) {
    // The admin image volume is mounted empty on a fresh install.
    await fs.promises.mkdir(path.join(IMAGES_PATH, "icons"), {
      recursive: true,
    });

    // Every write is awaited. These used to be bare `fs.promises.writeFile`
    // calls with no `await`, and `create` did not await the two helpers, so the
    // endpoint responded before the files existed and any failure surfaced as
    // an unhandled rejection rather than a 500.
    await this.write("logo.png", await this.toPng(file, LOGO_WIDTH));
    await this.write("favicon.ico", await this.toPng(file, FAVICON_WIDTH));

    await Promise.all(
      PWA_ICON_SIZES.map(async (size) =>
        this.write(
          `icons/icon-${size}x${size}.png`,
          await this.toPng(file, size),
        ),
      ),
    );
  }

  /**
   * Re-encodes the upload instead of copying it through. The bytes that get
   * served are then always a PNG that sharp itself produced, so a file that
   * merely starts with a PNG signature but carries something else in its tail
   * cannot be handed back to browsers.
   */
  private toPng(file: Buffer, width: number): Promise<Buffer> {
    return sharp(file).resize(width).png().toBuffer();
  }

  private write(relativePath: string, data: Buffer): Promise<void> {
    // No encoding argument: the payload is a Buffer, for which an encoding is
    // ignored. The previous `"binary"` argument implied a latin1 round-trip
    // that never happened.
    return fs.promises.writeFile(path.join(IMAGES_PATH, relativePath), data);
  }
}
