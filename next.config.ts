import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/adapter-pg", "@prisma/client", "pg"],
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;
