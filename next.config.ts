import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
