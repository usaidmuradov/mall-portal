import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { GET } from "@/app/health/route";

describe("GET /health (Phase 5 — Ship)", () => {
  it("answers 200 with status ok and the VERSION file contents", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");

    const body = (await res.json()) as { status: string; version: string };
    const expected = readFileSync(
      path.join(process.cwd(), "VERSION"),
      "utf8",
    ).trim();
    expect(body).toEqual({ status: "ok", version: expected });
  });
});
