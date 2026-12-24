import { describe, expect, it } from "vitest";

import {
  PRODUCT_IMPORT_COLUMNS,
  readImportTable,
  STORE_IMPORT_COLUMNS,
  validateProductImport,
  validateStoreImport,
  type ImportTable,
} from "@/lib/admin/import";
import { parseCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("parses plain rows with CRLF and a BOM", () => {
    expect(parseCsv("\uFEFFa,b\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("keeps commas and newlines inside quoted cells and unescapes quotes", () => {
    expect(
      parseCsv('name,note\r\n"Alo, dunyo","line 1\nline 2"\r\n"Say ""hi""",x'),
    ).toEqual([
      ["name", "note"],
      ["Alo, dunyo", "line 1\nline 2"],
      ['Say "hi"', "x"],
    ]);
  });

  it("drops blank rows and returns [] for empty text", () => {
    expect(parseCsv("\n\n")).toEqual([]);
    expect(parseCsv("a,b\n\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});

describe("readImportTable", () => {
  it("lower-cases the header, trims cells, ignores extra columns", () => {
    const result = readImportTable(
      " Slug , NAME_UZ ,extra\n nur-moda , Nur Moda ,x\n",
      ["slug", "name_uz"],
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.table.rows).toEqual([
        { line: 2, cells: { slug: "nur-moda", name_uz: "Nur Moda" } },
      ]);
    }
  });

  it("reports missing columns and empty files", () => {
    const missing = readImportTable("slug,name_uz\nx,y\n", STORE_IMPORT_COLUMNS);
    expect(missing).toMatchObject({ ok: false, error: "missing_columns" });
    if (!missing.ok && missing.error === "missing_columns") {
      expect(missing.missing).toContain("category_slug");
      expect(missing.missing).toContain("floor_number");
    }
    expect(readImportTable("  \n", PRODUCT_IMPORT_COLUMNS)).toEqual({
      ok: false,
      error: "empty",
    });
  });
});

describe("validateStoreImport", () => {
  const lookups = {
    categoryId: new Map([["boshqa", 9]]),
    floorId: new Map([[2, 2]]),
  };
  const table = (lines: string[]): ImportTable => {
    const result = readImportTable(
      STORE_IMPORT_COLUMNS.join(",") + "\n" + lines.join("\n"),
      STORE_IMPORT_COLUMNS,
    );
    if (!result.ok) throw new Error("table should parse");
    return result.table;
  };

  it("maps category slug and floor number to their ids", () => {
    const { rows, issues } = validateStoreImport(
      table(["yangi-dokon,Yangi Do'kon,Новый магазин,boshqa,2,,,,,10:00-22:00,true"]),
      lookups,
    );
    expect(issues).toEqual([]);
    expect(rows[0]).toMatchObject({
      slug: "yangi-dokon",
      category_id: 9,
      floor_id: 2,
      is_active: true,
      phone: "",
    });
  });

  it("flags bad rows with their line and keeps the valid ones", () => {
    const { rows, issues } = validateStoreImport(
      table([
        "yangi-dokon,Yangi,Новый,nope,2,,,,,,true",
        "ikkinchi,Ikkinchi,Второй,boshqa,9,,,,,,true",
        "uchinchi,Uchinchi,Третий,boshqa,2,,,,,,true",
        "uchinchi,Uchinchi 2,Третий 2,boshqa,2,,,,,,true",
        "Bad Slug,X,X,boshqa,2,,,,,,true",
        "tortinchi,To'rtinchi,Четвёртый,boshqa,2,,,,,,ha",
      ]),
      lookups,
    );
    expect(rows.map((row) => row.slug)).toEqual(["uchinchi", "tortinchi"]);
    expect(rows[1].is_active).toBe(true);
    expect(issues.map((issue) => [issue.line, issue.code])).toEqual([
      [2, "unknown_category"],
      [3, "unknown_floor"],
      [5, "duplicate"],
      [6, "invalid"],
    ]);
  });
});

describe("validateProductImport", () => {
  it("matches stores case-insensitively and flags unknown, duplicate and invalid rows", () => {
    const result = readImportTable(
      PRODUCT_IMPORT_COLUMNS.join(",") +
        "\n" +
        [
          "nur-moda,Ipak sharf,Шелковый шарф,320000,true",
          "nope-store,X,X,1000,true",
          "NUR-MODA,Ipak sharf,Шелковый шарф 2,310000,false",
          "nur-moda,Bad price,Bad,abc,true",
        ].join("\n"),
      PRODUCT_IMPORT_COLUMNS,
    );
    if (!result.ok) throw new Error("table should parse");
    const storeId = new Map([["nur-moda", 1]]);
    const { rows, issues } = validateProductImport(result.table, storeId);
    expect(rows).toEqual([
      {
        store_id: 1,
        name_uz: "Ipak sharf",
        name_ru: "Шелковый шарф",
        price: 320000,
        is_available: true,
        image_url: "",
      },
    ]);
    expect(issues.map((issue) => [issue.line, issue.code])).toEqual([
      [3, "unknown_store"],
      [4, "duplicate"],
      [5, "invalid"],
    ]);
  });

  it("accepts an optional image_url column and validates its host (Stage 6.2)", () => {
    const base = "https://abc.supabase.co";
    const result = readImportTable(
      PRODUCT_IMPORT_COLUMNS.join(",") +
        ",image_url\n" +
        [
          "nur-moda,Sharf,Шарф,1000,true,/images/products/sharf.jpg",
          `nur-moda,Soat,Часы,2000,true,${base}/storage/v1/object/public/media/products/1/x.jpg`,
          "nur-moda,Kofe,Кофе,3000,true,https://evil.example.com/x.jpg",
        ].join("\n"),
      PRODUCT_IMPORT_COLUMNS,
      ["image_url"],
    );
    if (!result.ok) throw new Error("table should parse");
    const { rows, issues } = validateProductImport(result.table, new Map([["nur-moda", 1]]), base);
    expect(rows).toHaveLength(2);
    expect(rows[0].image_url).toBe("/images/products/sharf.jpg");
    expect(rows[1].image_url).toContain("/storage/v1/object/public/media/products/1/x.jpg");
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ line: 4, code: "invalid", field: "image_url" });
  });
});
