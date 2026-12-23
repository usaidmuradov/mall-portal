import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isLang, LANG_COOKIE } from "@/lib/i18n";
import { clientIp, RATE_LIMITS, rateLimitKey } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit/store";
import { normalizeSearch } from "@/lib/search";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/suggest?q=… — type-ahead store suggestions for the search box.
 * Prefix match: Latin (transliterated) prefix on `name_uz`, Cyrillic prefix on
 * `name_ru`; at most 6 stores, public columns only (anon key + RLS).
 * Rate limited since Stage 5.2 (AGENTS §7: every public endpoint):
 * 60 requests per minute per IP, 429 + empty list beyond that.
 */
export async function GET(request: Request) {
  const limit = await hitRateLimit(
    rateLimitKey("suggest", clientIp(request.headers)),
    RATE_LIMITS.suggest,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { suggestions: [] },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (query === "") return NextResponse.json({ suggestions: [] });

  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_COOKIE)?.value;
  const paramLang = url.searchParams.get("lang");
  const lang = isLang(paramLang)
    ? paramLang
    : isLang(cookieLang)
      ? cookieLang
      : "uz";

  const latin = normalizeSearch(query).replace(/[^a-z0-9' ]+/g, " ").trim();
  const cyr = query
    .toLowerCase()
    .replace(/[^0-9a-zа-яёўғқҳ' ]+/g, " ")
    .trim();

  const orParts: string[] = [];
  if (latin !== "") orParts.push(`name_uz.ilike.${latin}%`);
  if (cyr !== "" && cyr !== latin) orParts.push(`name_ru.ilike.${cyr}%`);
  if (orParts.length === 0) return NextResponse.json({ suggestions: [] });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select(
      "slug, name_uz, name_ru, category:categories(name_uz, name_ru), floor:floors(number)",
    )
    .eq("is_active", true)
    .or(orParts.join(","))
    .order("name_uz")
    .limit(6);

  if (error) return NextResponse.json({ suggestions: [] });

  const floorWord = lang === "ru" ? "этаж" : "qavat";
  const suggestions = (data ?? []).map((row) => {
    const rawCategory = row.category;
    const category = Array.isArray(rawCategory) ? rawCategory[0] : rawCategory;
    const rawFloor = row.floor;
    const floor = Array.isArray(rawFloor) ? rawFloor[0] : rawFloor;

    const name = (lang === "ru"
      ? (row.name_ru ?? row.name_uz)
      : (row.name_uz ?? row.name_ru)) as string;
    const categoryName = category
      ? ((lang === "ru"
          ? (category.name_ru ?? category.name_uz)
          : (category.name_uz ?? category.name_ru)) as string)
      : "";
    const floorNumber = floor ? (floor.number as number) : 0;

    return {
      slug: row.slug as string,
      name,
      meta: [
        categoryName,
        floorNumber ? `${floorNumber}-${floorWord}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    };
  });

  return NextResponse.json({ suggestions });
}
