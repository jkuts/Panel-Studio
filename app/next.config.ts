import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The first auto-assigned Vercel address sends visitors to the demo's public address.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "panel-studio-eight.vercel.app" }],
        destination: "https://panel-studio-demo.vercel.app/:path*",
        permanent: true,
      },
    ]
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
