import fs from "node:fs";
import path from "node:path";

import { NextResponse } from "next/server";

/**
 * GET /health — liveness probe for the deploy (Phase 5 — Ship, AGENTS §Phase 5).
 * Answers 200 `{ status: "ok", version }`; `version` is read from the `VERSION`
 * file at the repo root, which `outputFileTracingIncludes` in next.config.ts
 * copies into this route's server bundle (Vercel only ships traced files with
 * a serverless function). No secrets, no database access — safe for an uptime
 * monitor; `Cache-Control: no-store` so a CDN edge never caches the probe.
 */
export const dynamic = "force-dynamic";

export function GET() {
  let version = "unknown";
  try {
    version =
      fs.readFileSync(path.join(process.cwd(), "VERSION"), "utf8").trim() ||
      "unknown";
  } catch {
    // VERSION missing from the bundle: the deploy is still alive, answer 200.
  }

  return NextResponse.json(
    { status: "ok", version },
    { headers: { "Cache-Control": "no-store" } },
  );
}
