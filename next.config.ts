import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Phase 5: GET /health reads VERSION at runtime; Vercel ships only traced
  // files with a serverless function, so include the file explicitly.
  outputFileTracingIncludes: {
    "/health": ["./VERSION"],
  },
  // Stage 6: image uploads travel through Server Actions (default body limit 1 MB).
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  // Stage 6: uploaded images live in the public Supabase Storage bucket `media`.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/media/**",
      },
    ],
  },
  // Dev-only: allow the phone on the LAN to reach the HMR dev resources
  // (Next blocks cross-origin /_next/hmr requests from unknown hosts; without
  // this the phone gets no hydration and every `.reveal` block stays hidden).
  // The PC's LAN IP changes when the router reassigns it (was 192.168.21.146,
  // now 192.168.220.146) — keep this in sync with the current address.
  allowedDevOrigins: ["192.168.220.146"],
  // Baseline security headers (Stage 5.5 security review). A full nonce-based
  // CSP is deferred: Next.js inline scripts need a nonce, see docs/SECURITY_REVIEW.md.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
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
