import { NextResponse } from "next/server";
import { z } from "zod";

import { clientIp, RATE_LIMITS, rateLimitKey } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit/store";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * POST /api/events — store one lightweight analytics event.
 *
 * `events` has no INSERT policy for anon (RLS blocks direct writes from the
 * browser), so the insert runs here after zod validation, using the
 * service-role client (server only). Rate limited since Stage 5.2:
 * 30 events per minute per IP, 429 + Retry-After beyond that.
 * Bodies over 2 KB are rejected before parsing (Stage 5.5 security review).
 */
const MAX_BODY_BYTES = 2048;
const EVENT_TYPES = [
  "search",
  "store_card_view",
  "contact_click",
  "promo_view",
  "map_open",
  "floor_switch",
] as const;

const payloadSchema = z
  .record(
    z.string().min(1).max(40),
    z.union([z.string().max(200), z.number().finite(), z.boolean()]),
  )
  .refine((value) => Object.keys(value).length <= 6, {
    message: "payload supports at most 6 keys",
  });

const eventSchema = z.object({
  type: z.enum(EVENT_TYPES),
  store_id: z.number().int().positive().optional(),
  payload: payloadSchema.optional(),
});

export async function POST(request: Request) {
  const limit = await hitRateLimit(
    rateLimitKey("events", clientIp(request.headers)),
    RATE_LIMITS.events,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "payload too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "payload too large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid event",
        issues: parsed.error.issues.map((issue) => issue.message),
      },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("events").insert({
    type: parsed.data.type,
    store_id: parsed.data.store_id ?? null,
    // payload is NOT NULL DEFAULT '{}' — omit the key instead of sending null.
    ...(parsed.data.payload ? { payload: parsed.data.payload } : {}),
  });

  if (error) {
    console.error("events insert error:", JSON.stringify(error));
    if (error.code === "23503") {
      return NextResponse.json({ error: "unknown store_id" }, { status: 400 });
    }
    return NextResponse.json(
      { error: "could not store event" },
      { status: 500 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
