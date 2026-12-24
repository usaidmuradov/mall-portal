import { describe, expect, it } from "vitest";

import {
  isAllowedImageFile,
  isAllowedMediaUrl,
  MAX_IMAGE_BYTES,
  mediaPath,
} from "@/lib/media";

const BASE = "https://abc.supabase.co";

describe("isAllowedImageFile", () => {
  it("accepts jpeg/png/webp up to 2 MB", () => {
    expect(isAllowedImageFile({ type: "image/jpeg", size: 1000 })).toBe(true);
    expect(isAllowedImageFile({ type: "image/png", size: MAX_IMAGE_BYTES })).toBe(true);
    expect(isAllowedImageFile({ type: "image/webp", size: 1 })).toBe(true);
  });

  it("rejects other types, empty and oversized files", () => {
    expect(isAllowedImageFile({ type: "image/gif", size: 1000 })).toBe(false);
    expect(isAllowedImageFile({ type: "application/pdf", size: 1000 })).toBe(false);
    expect(isAllowedImageFile({ type: "image/jpeg", size: 0 })).toBe(false);
    expect(isAllowedImageFile({ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 })).toBe(false);
  });
});

describe("mediaPath", () => {
  it("builds owner-scoped paths for each kind", () => {
    expect(mediaPath("stores", 7, "image/jpeg", "abc-123")).toBe("stores/7/abc-123.jpg");
    expect(mediaPath("products", 12, "image/png", "x")).toBe("products/12/x.png");
    expect(mediaPath("stores", 7, "image/webp", "a b/c")).toBe("stores/7/abc.webp");
  });

  it("falls back to jpg for unknown mime types", () => {
    expect(mediaPath("products", 3, "image/gif", "id")).toBe("products/3/id.jpg");
  });
});

describe("isAllowedMediaUrl", () => {
  it("accepts seed paths", () => {
    expect(isAllowedMediaUrl("/images/stores/nur-moda.jpg", BASE)).toBe(true);
    expect(isAllowedMediaUrl("/images/mall/hero.jpg", BASE)).toBe(true);
  });

  it("accepts this project's public media bucket", () => {
    expect(
      isAllowedMediaUrl(`${BASE}/storage/v1/object/public/media/stores/7/x.jpg`, BASE),
    ).toBe(true);
  });

  it("rejects external hosts, other buckets, traversal and empty values", () => {
    expect(isAllowedMediaUrl("https://evil.example.com/x.jpg", BASE)).toBe(false);
    expect(
      isAllowedMediaUrl(`${BASE}/storage/v1/object/public/other/stores/7/x.jpg`, BASE),
    ).toBe(false);
    expect(isAllowedMediaUrl(`${BASE}/storage/v1/object/public/media/`, BASE)).toBe(false);
    expect(isAllowedMediaUrl("/images/../secret.txt", BASE)).toBe(false);
    expect(isAllowedMediaUrl(`${BASE}/storage/v1/object/public/media/a/../b.jpg`, BASE)).toBe(false);
    expect(isAllowedMediaUrl("", BASE)).toBe(false);
  });
});
