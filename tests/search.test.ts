import { describe, expect, it } from "vitest";

import {
  buildSearchText,
  normalizeSearch,
  searchTokens,
} from "@/lib/search";

describe("normalizeSearch", () => {
  it("gives the same result for Latin and Cyrillic queries", () => {
    expect(normalizeSearch("Кроссовка")).toBe(normalizeSearch("krossovka"));
    expect(normalizeSearch("Нур Мода")).toBe(normalizeSearch("  NUR   moda "));
  });

  it("unifies apostrophes and drops punctuation", () => {
    expect(normalizeSearch("Oʻzbek!")).toBe("o'zbek");
    expect(normalizeSearch("qishki, chegirmalar -20%")).toBe(
      "qishki chegirmalar 20",
    );
  });

  it("strips ILIKE wildcards so a query cannot match everything", () => {
    expect(normalizeSearch("%_%")).toBe("");
    expect(searchTokens("%")).toEqual([]);
  });
});

describe("searchTokens", () => {
  it("splits a query into tokens", () => {
    expect(searchTokens("Nur  moda")).toEqual(["nur", "moda"]);
  });

  it("returns no tokens for an empty or blank query", () => {
    expect(searchTokens("   ")).toEqual([]);
  });
});

describe("buildSearchText", () => {
  it("builds lower-case search text from parts", () => {
    expect(buildSearchText("Nur Moda", "Zamonaviy kiyimlar.")).toBe(
      "nur moda zamonaviy kiyimlar",
    );
  });

  it("skips empty parts", () => {
    expect(buildSearchText("Krossovka", null, undefined)).toBe("krossovka");
  });
});
