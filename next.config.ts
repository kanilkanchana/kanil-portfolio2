import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host" as const, value: "kanil-portfolio2-gw36[.]vercel[.]app" }],
      destination: "https://www.kanilkanchana.site/:path*",
      permanent: false,
    }];
  },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  turbopack: {
    root: projectRoot,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "robohash.org",
      },
    ],
  },
};

export default nextConfig;
