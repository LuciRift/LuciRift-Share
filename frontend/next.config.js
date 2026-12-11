/** @type {import('next').NextConfig} */
const { version } = require("./package.json");

module.exports = {
  output: "standalone",
  // The repository root also carries a package-lock.json, so Turbopack would
  // otherwise infer the root one directory up and warn on every build.
  turbopack: {
    root: __dirname,
  },
  env: {
    VERSION: version,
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
