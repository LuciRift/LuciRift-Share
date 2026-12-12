/** @type {import('next').NextConfig} */
const { version } = require("./package.json");

// Shown on the admin dashboard. The build passes APP_VERSION so an image
// reports the tag it was released under; package.json is the fallback for a
// local build, where there is no tag to report.
const appVersion = process.env.APP_VERSION || version;

module.exports = {
  output: "standalone",
  // The repository root also carries a package-lock.json, so Turbopack would
  // otherwise infer the root one directory up and warn on every build.
  turbopack: {
    root: __dirname,
  },
  env: {
    VERSION: appVersion,
  },
  reactStrictMode: true,
  // Don't advertise the framework version to every visitor.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
