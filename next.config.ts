import type { NextConfig } from "next";

// User site (https://alitk777.github.io) is served from the domain root, so no basePath.
// `out/` is a fully static export that GitHub Pages can host with no Node server.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
