import { describe, expect, it } from "vitest";

import {
  KEYWORD_CATEGORIES,
  keywordCategories,
  matchMapStores,
  type MapSearchProduct,
  type MapSearchStore,
} from "@/lib/map-search";

const stores: MapSearchStore[] = [
  {
    slug: "nur-moda",
    name: "Nur Moda",
    names: ["Nur Moda", "Нур Мода"],
    categorySlug: "ayollar-kiyimi",
    categoryName: "Ayollar kiyimi",
    floorNumber: 1,
    zoneCode: "F1-Z01",
  },
  {
    slug: "oyoq-kiyim",
    name: "Oyoq Kiyim",
    names: ["Oyoq Kiyim", "Оёк Кийим"],
    categorySlug: "poyabzal",
    categoryName: "Poyabzal",
    floorNumber: 1,
    zoneCode: "F1-Z04",
  },
  {
    slug: "shirin-kosmetik",
    name: "Shirin Kosmetik",
    names: ["Shirin Kosmetik", "Ширин Косметик"],
    categorySlug: "kosmetika",
    categoryName: "Kosmetika",
    floorNumber: 1,
    zoneCode: "F1-Z03",
  },
];

const products: MapSearchProduct[] = [
  { storeSlug: "nur-moda", names: ["Tufli loafer", "Туфли лофер"] },
  { storeSlug: "shirin-kosmetik", names: ["Atir Rose", "Парфюм Роуз"] },
];

describe("Stage 6.7 map search", () => {
  it("matches store names in Latin and Cyrillic", () => {
    const latin = matchMapStores({ stores, products, query: "nur", category: "" });
    expect(latin.map((result) => result.slug)).toEqual(["nur-moda"]);
    expect(latin[0].match).toBe("name");

    const cyrillic = matchMapStores({
      stores,
      products,
      query: "ширин",
      category: "",
    });
    expect(cyrillic.map((result) => result.slug)).toEqual(["shirin-kosmetik"]);
  });

  it("matches a product name and ranks product matches before keyword-category ones", () => {
    const results = matchMapStores({
      stores,
      products,
      query: "tufli",
      category: "",
    });
    expect(results.map((result) => [result.slug, result.match])).toEqual([
      ["nur-moda", "product"],
      ["oyoq-kiyim", "category"],
    ]);
  });

  it("maps keywords to categories", () => {
    expect(keywordCategories("Tufli")).toEqual(["poyabzal"]);
    expect(keywordCategories("atir")).toEqual(["kosmetika"]);
    expect(keywordCategories("kiyim")).toEqual([
      "ayollar-kiyimi",
      "erkaklar-kiyimi",
      "bolalar-kiyimi",
    ]);
    expect(keywordCategories("noma'lum")).toEqual([]);
    expect(KEYWORD_CATEGORIES.tufli).toEqual(["poyabzal"]);
  });

  it("filters by category and lists it when the query is empty", () => {
    const onlyShoes = matchMapStores({
      stores,
      products,
      query: "tufli",
      category: "poyabzal",
    });
    expect(onlyShoes.map((result) => result.slug)).toEqual(["oyoq-kiyim"]);

    const categoryList = matchMapStores({
      stores,
      products,
      query: "",
      category: "kosmetika",
    });
    expect(categoryList.map((result) => [result.slug, result.match])).toEqual([
      ["shirin-kosmetik", "category"],
    ]);
  });

  it("returns nothing for unknown words or an inactive search", () => {
    expect(
      matchMapStores({ stores, products, query: "zzzz", category: "" }),
    ).toEqual([]);
    expect(
      matchMapStores({ stores, products, query: "", category: "" }),
    ).toEqual([]);
  });
});
