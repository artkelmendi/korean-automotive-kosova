import type { NextConfig } from "next";

// Set for GitHub Pages, where the site lives under /<repo>. Empty for local work or an own domain.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
