import { FileValidator } from "@nestjs/common";

/** The 8-byte PNG signature from the PNG spec, section 5.2. */
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

/**
 * Checks that an upload really is a PNG.
 *
 * Nest's built-in `FileTypeValidator` matches against `file.mimetype`, which is
 * taken verbatim from the multipart `Content-Type` the client supplied - so it
 * only proves the client was willing to type "image/png", not that the bytes
 * are an image at all. This looks at the file instead.
 */
export class PngFileValidator extends FileValidator<Record<string, never>> {
  constructor() {
    super({});
  }

  isValid(file?: Express.Multer.File): boolean {
    if (!file?.buffer || file.buffer.length < PNG_SIGNATURE.length) {
      return false;
    }

    return file.buffer
      .subarray(0, PNG_SIGNATURE.length)
      .equals(PNG_SIGNATURE);
  }

  buildErrorMessage(): string {
    return "The uploaded file must be a PNG image";
  }
}
