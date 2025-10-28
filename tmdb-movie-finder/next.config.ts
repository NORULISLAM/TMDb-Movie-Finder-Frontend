import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // <-- needed for Docker standalone build
  images: {
    domains: ["image.tmdb.org"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
  experimental: {
    optimizePackageImports: [""],
  },

  outputFileTracingRoot: __dirname,
};

export default nextConfig;
