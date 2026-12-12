import Image from "next/image";

/**
 * The application logo.
 *
 * `next/image` rather than a bare `<img>`: the dimensions are reserved before
 * the file arrives, so the header and hero no longer shift as it loads.
 *
 * The logo is replaceable from the admin configuration, so it is served from
 * /img/logo.png at runtime and cannot be statically imported. `unoptimized`
 * skips the optimizer for exactly that reason - the file on disk is whatever
 * the administrator uploaded, and routing it through the optimizer would serve
 * a stale cached copy after a change.
 *
 * `alt=""` with `aria-hidden`: every placement sits beside the application
 * name as text, so announcing "logo" would only repeat it.
 */
const Logo = ({
  height,
  width,
  glow,
}: {
  height: number;
  width: number;
  /** Soft brand halo. Used where the logo is a focal point. */
  glow?: boolean;
}) => (
  <Image
    src="/img/logo.png"
    alt=""
    aria-hidden="true"
    height={height}
    width={width}
    unoptimized
    priority
    style={{
      objectFit: "contain",
      borderRadius: Math.round(Math.min(height, width) * 0.22),
      filter: glow
        ? "drop-shadow(0 4px 14px rgba(71, 107, 171, 0.45))"
        : undefined,
    }}
  />
);

export default Logo;
