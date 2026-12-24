import { z } from "zod";

import { slugField } from "@/lib/admin/validation";
import { parseCsv } from "@/lib/csv";
import { isAllowedMediaUrl } from "@/lib/media";

/**
 * CSV import helpers (Stage 5.3, PRD F10): "stores and content from a table
 * file". Two imports are supported — stores (upsert by slug) and products
 * (upsert by store slug + name_uz). Pure functions: header reading, row
 * validation and duplicate detection; the Server Actions in
 * lib/admin/actions.ts do the database writes. Excel files must be saved as
 * "CSV UTF-8".
 */
export const STORE_IMPORT_COLUMNS = [
  "slug",
  "name_uz",
  "name_ru",
  "category_slug",
  "floor_number",
  "description_uz",
  "description_ru",
  "phone",
  "telegram_url",
  "hours",
  "is_active",
] as const;

export const PRODUCT_IMPORT_COLUMNS = [
  "store_slug",
  "name_uz",
  "name_ru",
  "price",
  "is_available",
] as const;

/** Optional product columns (Stage 6.2): present in the file → validated and saved. */
export const PRODUCT_IMPORT_OPTIONAL_COLUMNS = ["image_url"] as const;

export const MAX_IMPORT_ROWS = 200;
export const MAX_IMPORT_BYTES = 256 * 1024;

export type ImportTableRow = { line: number; cells: Record<string, string> };
export type ImportTable = { rows: ImportTableRow[] };

export type ReadTableResult =
  | { ok: true; table: ImportTable }
  | { ok: false; error: "empty" | "missing_columns"; missing?: string[] };

/**
 * First CSV row is the header (case-insensitive, trimmed); every expected
 * column must be present, unknown extra columns are ignored. Row numbers are
 * logical data rows: the header is row 1, the first data row is 2.
 */
export function readImportTable(
  text: string,
  expected: readonly string[],
  optional: readonly string[] = [],
): ReadTableResult {
  const rows = parseCsv(text);
  if (rows.length === 0) return { ok: false, error: "empty" };
  const header = rows[0].map((cell) => cell.trim().toLowerCase());
  const missing = expected.filter((column) => !header.includes(column));
  if (missing.length > 0) {
    return { ok: false, error: "missing_columns", missing };
  }
  const wanted = [...expected, ...optional];
  const tableRows: ImportTableRow[] = rows.slice(1).map((cells, index) => {
    const record: Record<string, string> = {};
    header.forEach((column, columnIndex) => {
      if (wanted.includes(column)) {
        record[column] = (cells[columnIndex] ?? "").trim();
      }
    });
    return { line: index + 2, cells: record };
  });
  return { ok: true, table: { rows: tableRows } };
}

const boolText = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null
      ? "true"
      : String(value).trim().toLowerCase(),
  z
    .enum(["1", "0", "true", "false", "ha", "yo'q", "yes", "no"], {
      message: "expected true/false (1/0, ha/yo'q, yes/no)",
    })
    .transform((value) => ["1", "true", "ha", "yes"].includes(value)),
);

const storeImportSchema = z.object({
  slug: slugField,
  name_uz: z.string().trim().min(1).max(80),
  name_ru: z.string().trim().min(1).max(80),
  category_slug: z.string().trim().min(1).max(60),
  floor_number: z.coerce.number().int().positive(),
  description_uz: z.string().trim().max(400).optional().default(""),
  description_ru: z.string().trim().max(400).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  telegram_url: z.string().trim().max(120).optional().default(""),
  hours: z.string().trim().max(60).optional().default(""),
  is_active: boolText,
});

const productImportSchema = z.object({
  store_slug: z.string().trim().min(1).max(60),
  name_uz: z.string().trim().min(1).max(80),
  name_ru: z.string().trim().min(1).max(80),
  price: z.coerce.number().finite().nonnegative().max(9_999_999_999),
  is_available: boolText,
  image_url: z.string().trim().max(300).optional().default(""),
});

export type ImportIssue =
  | { line: number; code: "invalid"; field: string; detail: string }
  | { line: number; code: "unknown_category"; value: string }
  | { line: number; code: "unknown_floor"; value: string }
  | { line: number; code: "unknown_store"; value: string }
  | { line: number; code: "duplicate"; value: string };

export type StoreImportRow = {
  slug: string;
  name_uz: string;
  name_ru: string;
  category_id: number;
  floor_id: number;
  description_uz: string;
  description_ru: string;
  phone: string;
  telegram_url: string;
  hours: string;
  is_active: boolean;
};

export type ProductImportRow = {
  store_id: number;
  name_uz: string;
  name_ru: string;
  price: number;
  is_available: boolean;
  image_url: string;
};

function invalidIssue(line: number, error: z.ZodError): ImportIssue {
  const issue = error.issues[0];
  const field = issue && issue.path.length > 0 ? issue.path.join(".") : "row";
  return {
    line,
    code: "invalid",
    field,
    detail: issue ? issue.message : "invalid row",
  };
}

/** Validate store rows against the live category slugs and floor numbers. */
export function validateStoreImport(
  table: ImportTable,
  lookups: { categoryId: Map<string, number>; floorId: Map<number, number> },
): { rows: StoreImportRow[]; issues: ImportIssue[] } {
  const rows: StoreImportRow[] = [];
  const issues: ImportIssue[] = [];
  const seen = new Set<string>();
  for (const row of table.rows) {
    const parsed = storeImportSchema.safeParse(row.cells);
    if (!parsed.success) {
      issues.push(invalidIssue(row.line, parsed.error));
      continue;
    }
    const data = parsed.data;
    if (seen.has(data.slug)) {
      issues.push({ line: row.line, code: "duplicate", value: data.slug });
      continue;
    }
    seen.add(data.slug);
    const categoryId = lookups.categoryId.get(data.category_slug.toLowerCase());
    if (categoryId === undefined) {
      issues.push({
        line: row.line,
        code: "unknown_category",
        value: data.category_slug,
      });
      continue;
    }
    const floorId = lookups.floorId.get(data.floor_number);
    if (floorId === undefined) {
      issues.push({
        line: row.line,
        code: "unknown_floor",
        value: String(data.floor_number),
      });
      continue;
    }
    rows.push({
      slug: data.slug,
      name_uz: data.name_uz,
      name_ru: data.name_ru,
      category_id: categoryId,
      floor_id: floorId,
      description_uz: data.description_uz,
      description_ru: data.description_ru,
      phone: data.phone,
      telegram_url: data.telegram_url,
      hours: data.hours,
      is_active: data.is_active,
    });
  }
  return { rows, issues };
}

/** Validate product rows against the live store slugs; key = store + name_uz. */
export function validateProductImport(
  table: ImportTable,
  storeId: Map<string, number>,
  supabaseUrl = "",
): { rows: ProductImportRow[]; issues: ImportIssue[] } {
  const rows: ProductImportRow[] = [];
  const issues: ImportIssue[] = [];
  const seen = new Set<string>();
  for (const row of table.rows) {
    const parsed = productImportSchema.safeParse(row.cells);
    if (!parsed.success) {
      issues.push(invalidIssue(row.line, parsed.error));
      continue;
    }
    const data = parsed.data;
    if (data.image_url !== "" && !isAllowedMediaUrl(data.image_url, supabaseUrl)) {
      issues.push({
        line: row.line,
        code: "invalid",
        field: "image_url",
        detail: "use /images/... or this project's media bucket URL",
      });
      continue;
    }
    const id = storeId.get(data.store_slug.toLowerCase());
    if (id === undefined) {
      issues.push({
        line: row.line,
        code: "unknown_store",
        value: data.store_slug,
      });
      continue;
    }
    const key = `${id}:${data.name_uz.toLowerCase()}`;
    if (seen.has(key)) {
      issues.push({
        line: row.line,
        code: "duplicate",
        value: `${data.store_slug} / ${data.name_uz}`,
      });
      continue;
    }
    seen.add(key);
    rows.push({
      store_id: id,
      name_uz: data.name_uz,
      name_ru: data.name_ru,
      price: data.price,
      is_available: data.is_available,
      image_url: data.image_url,
    });
  }
  return { rows, issues };
}

/** Result state returned by the import Server Actions (useActionState). */
export type ImportState = {
  status: "idle" | "ok" | "error";
  created: number;
  updated: number;
  /** Localized summary or file-level error message. */
  message: string;
  issues: { line: number; message: string }[];
};

export const INITIAL_IMPORT_STATE: ImportState = {
  status: "idle",
  created: 0,
  updated: 0,
  message: "",
  issues: [],
};

