import { describe, expect, it } from "vitest";

import {
  productAddSchema,
  productUpdateSchema,
  promoCreateSchema,
  storeFieldsSchema,
} from "@/lib/tenant/validation";

describe("storeFieldsSchema", () => {
  it("accepts the store card fields and fills optional blanks", () => {
    const parsed = storeFieldsSchema.safeParse({
      name_uz: "Nur Moda",
      name_ru: "Нур Мода",
      description_uz: "Tavsif",
      description_ru: "",
      phone: "+998 71 200 00 01",
      telegram_url: "@nurmoda",
      hours: "10:00-22:00",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name_uz).toBe("Nur Moda");
      expect(parsed.data.description_ru).toBe("");
    }
  });

  it("drops admin-only fields from a tenant proposal", () => {
    const parsed = storeFieldsSchema.safeParse({
      name_uz: "Nur Moda",
      name_ru: "Нур Мода",
      slug: "hacked-slug",
      category_id: 5,
      floor_id: 4,
      zone_id: 12,
      is_active: "on",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const payload = parsed.data as Record<string, unknown>;
      for (const key of ["slug", "category_id", "floor_id", "zone_id", "is_active"]) {
        expect(key in payload).toBe(false);
      }
    }
  });

  it("rejects an empty name", () => {
    expect(
      storeFieldsSchema.safeParse({ name_uz: " ", name_ru: "X" }).success,
    ).toBe(false);
  });
});

describe("product schemas", () => {
  it("coerces the price and rejects zero/empty", () => {
    const ok = productAddSchema.safeParse({
      name_uz: "Koylak",
      name_ru: "Платье",
      price: "450000",
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.price).toBe(450000);
    expect(
      productAddSchema.safeParse({ name_uz: "A", name_ru: "Б", price: "" })
        .success,
    ).toBe(false);
  });

  it("treats the availability checkbox like a boolean", () => {
    const base = {
      product_id: "7",
      name_uz: "A",
      name_ru: "Б",
      price: "12000",
    };
    const on = productUpdateSchema.safeParse({ ...base, is_available: "on" });
    expect(on.success && on.data.is_available).toBe(true);
    const off = productUpdateSchema.safeParse(base);
    expect(off.success && off.data.is_available).toBe(false);
  });

  it("accepts our media URLs and rejects external image links (Stage 6.3)", () => {
    const ok = storeFieldsSchema.safeParse({
      name_uz: "Nur Moda",
      name_ru: "Нур Мода",
      photo_url: "/images/stores/nur-moda.jpg",
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.photo_url).toBe("/images/stores/nur-moda.jpg");

    const withImage = productAddSchema.safeParse({
      name_uz: "Koylak",
      name_ru: "Платье",
      price: "450000",
      image_url: "/images/products/namuna.jpg",
    });
    expect(withImage.success).toBe(true);

    const external = productAddSchema.safeParse({
      name_uz: "A",
      name_ru: "Б",
      price: "1000",
      image_url: "https://evil.example.com/x.jpg",
    });
    expect(external.success).toBe(false);
  });
});

describe("promoCreateSchema", () => {
  const base = {
    title_uz: "Chegirma -10%",
    title_ru: "Скидка -10%",
    description_uz: "",
    description_ru: "",
    starts_at: "2026-12-23T09:00",
    ends_at: "2027-01-02T09:00",
  };

  it("converts the window to ISO strings", () => {
    const parsed = promoCreateSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.starts_at).toBe(
        new Date("2026-12-23T09:00").toISOString(),
      );
    }
  });

  it("requires ends_at >= starts_at", () => {
    expect(
      promoCreateSchema.safeParse({ ...base, ends_at: "2026-12-01T09:00" })
        .success,
    ).toBe(false);
  });

  it("re-validates a stored ISO payload (moderation round-trip)", () => {
    const first = promoCreateSchema.safeParse(base);
    expect(first.success).toBe(true);
    if (first.success) {
      const second = promoCreateSchema.safeParse(first.data);
      expect(second.success).toBe(true);
      if (second.success) expect(second.data).toEqual(first.data);
    }
  });
});
