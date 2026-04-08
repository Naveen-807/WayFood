import type { NextConfig } from "next";

const nextConfig = {
  typedRoutes: true,
  turbopack: {
    root: process.cwd()
  }
} satisfies NextConfig;

export default nextConfig;