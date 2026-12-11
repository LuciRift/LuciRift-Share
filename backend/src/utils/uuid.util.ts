/**
 * Canonical UUID validation.
 *
 * Replaces the `uuid` package, which was depended on solely for its `validate`
 * export. Dropping it removes a transitive advisory and decouples this project
 * from that package's release cadence (and from `ldapts` happening to pin a
 * different major of it).
 *
 * This is a security control, not a convenience check: the validated value is
 * interpolated into a filesystem path and an S3 object key, so a value
 * containing `/` or `..` must never pass. It is deliberately stricter than
 * `uuid.validate`, which also accepts the nil and max UUIDs - file IDs are
 * produced by `crypto.randomUUID`, so only well-formed versioned UUIDs with a
 * valid RFC 4122 variant need to be accepted.
 */
const CANONICAL_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUUID(value: unknown): boolean {
  return typeof value === "string" && CANONICAL_UUID.test(value);
}
