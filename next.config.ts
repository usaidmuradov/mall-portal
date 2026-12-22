import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only: allow the phone on the LAN to reach the HMR dev resources
  // (Next blocks cross-origin /_next/hmr requests from unknown hosts).
  allowedDevOrigins: ["192.168.21.146"],
  // Cache Components are intentionally off: every public page reads the `lang`
  // cookie and live Supabase data per request (docs/decisions.md 2026-12-19).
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
