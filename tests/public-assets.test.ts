import { describe, expect, it } from "vitest";

import { publicAssetExists } from "@/lib/public-assets";

describe("Stage 6.8 public asset check", () => {
  it("finds a file that exists under public/", () => {
    expect(publicAssetExists("/images/stores/amir-kiyim.jpg")).toBe(true);
  });

  it("returns false for a missing file", () => {
    expect(publicAssetExists("/images/mall/does-not-exist.jpg")).toBe(false);
  });

  it("rejects non-public paths and traversal attempts", () => {
    expect(publicAssetExists("images/stores/amir-kiyim.jpg")).toBe(false);
    expect(publicAssetExists("/../package.json")).toBe(false);
    expect(publicAssetExists("/images/../../package.json")).toBe(false);
    expect(publicAssetExists("/images\\stores\\amir-kiyim.jpg")).toBe(false);
  });
});
