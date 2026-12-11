/**
 * Reduces a user-supplied filename to something safe to use as a single path
 * segment: an S3 object key component, or an entry name inside a zip.
 *
 * Uploaded names reach the server verbatim, so a share can legitimately
 * contain a file called `../../../etc/passwd`. Two places cared:
 *
 *  - The S3 provider built object keys as `<prefix><shareId>/<name>`, so such
 *    a name escaped the share's prefix and could read or overwrite objects
 *    belonging to another share.
 *  - Zip entry names are written as given, and a fair number of extractors
 *    still follow `..` out of the target directory ("zip slip"), which makes
 *    the archive dangerous to whoever downloads it.
 *
 * Normal names are returned unchanged, so this does not disturb object keys
 * that existing S3 deployments already hold.
 */
export function sanitizeFileName(name: string, fallback: string): string {
  const base = String(name ?? "")
    // Keep only the last segment, so both POSIX and Windows separators -
    // and any `..` ahead of them - collapse away.
    .split(/[\\/]/)
    .pop()
    // Control characters are mishandled by several archive tools and have no
    // business in a filename.
    // Matching control characters is precisely the point here.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();

  if (base === "" || base === "." || base === "..") return fallback;

  return base;
}
