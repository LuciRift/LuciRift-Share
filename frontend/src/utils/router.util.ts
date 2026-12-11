/**
 * Narrows a caller-supplied redirect target to a same-origin path.
 *
 * The previous implementation only prefixed a missing leading slash, which
 * let a protocol-relative URL straight through: `//evil.com` already starts
 * with `/`, so it was returned unchanged and `router.push` sent the visitor
 * to another origin. `/\evil.com` did the same, because browsers normalise a
 * backslash in a URL to a forward slash before resolving it.
 *
 * Resolving against a fixed base and keeping only what stayed on that origin
 * closes the whole class rather than the two spellings above: anything that
 * parses to a different origin - an absolute URL, a protocol-relative one, a
 * `javascript:` URL - falls back to the site root. The base is a placeholder;
 * nothing from it is ever returned.
 *
 * It is deliberately strict. The redirect targets in this app are in-app
 * paths after sign-in, after TOTP, and from the error page, so a value that
 * does not resolve to one is not worth trying to salvage.
 */
export function safeRedirectPath(path: string | undefined) {
  if (!path) return "/";

  const base = "http://redirect.invalid";

  let url: URL;
  try {
    url = new URL(path, base);
  } catch {
    return "/";
  }

  if (url.origin !== base) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}
