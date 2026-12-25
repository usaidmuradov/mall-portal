import { describe, expect, it } from "vitest";

import {
  buildMapFeatures,
  buildMapZones,
  CATEGORY_ACCENT_FALLBACK,
  CATEGORY_ACCENTS,
  categoryAccent,
  FEATURE_KINDS,
  polygonBounds,
  polygonCentre,
} from "@/lib/map";

describe("polygonCentre", () => {
  it("averages the polygon vertices", () => {
    expect(polygonCentre("40,40 210,40 210,170 40,170")).toEqual({
      x: 125,
      y: 105,
    });
  });

  it("ignores extra whitespace and malformed pairs", () => {
    expect(
      polygonCentre("  40,40   210,40 bad 210,170 40,170 "),
    ).toEqual({ x: 125, y: 105 });
    expect(polygonCentre("")).toEqual({ x: 0, y: 0 });
  });
});

describe("buildMapZones", () => {
  const zones = [
    {
      code: "f1-z01",
      polygon: "40,40 210,40 210,170 40,170",
      store: { slug: "nur-moda", name: "Nur Moda" },
    },
    {
      code: "f1-z02",
      polygon: "220,40 390,40 390,170 220,170",
      store: null,
    },
    {
      code: "f1-z03",
      polygon: "400,40 570,40 570,170 400,170",
      store: { slug: "shirin-kosmetik", name: "Shirin Kosmetik" },
    },
  ];

  it("links a zone with a store to its store card", () => {
    const result = buildMapZones(zones, "");
    expect(result[0].href).toBe("/dokonlar/nur-moda");
    expect(result[0].name).toBe("Nur Moda");
  });

  it("leaves a zone without a store unlinked", () => {
    const result = buildMapZones(zones, "");
    expect(result[1].href).toBeNull();
    expect(result[1].name).toBe("F1-Z02");
  });

  it("marks only the selected store's zone", () => {
    const result = buildMapZones(zones, "shirin-kosmetik");
    expect(result.map((zone) => zone.selected)).toEqual([false, false, true]);
  });

  it("selects nothing for an unknown slug", () => {
    expect(buildMapZones(zones, "nope").every((zone) => !zone.selected)).toBe(
      true,
    );
  });
});

describe("Stage 6.4 map helpers", () => {
  it("buildMapFeatures adds the polygon centre to each feature", () => {
    const result = buildMapFeatures([
      { kind: "lift", label: "Lift", polygon: "705,215 765,215 765,285 705,285" },
      {
        kind: "atrium",
        label: "Atrium",
        polygon: "330,170 470,170 500,200 500,300 470,330 330,330 300,300 300,200",
      },
    ]);
    expect(result[0].centre).toEqual({ x: 735, y: 250 });
    expect(result[0].kind).toBe("lift");
    expect(result[1].centre).toEqual({ x: 400, y: 250 });
  });

  it("covers all ten feature kinds", () => {
    expect(FEATURE_KINDS).toHaveLength(10);
    expect(FEATURE_KINDS).toContain("parking");
    expect(FEATURE_KINDS).toContain("corridor");
    expect(FEATURE_KINDS).toContain("entrance");
  });

  it("categoryAccent maps known categories and falls back to muted grey", () => {
    expect(categoryAccent("sport")).toBe(CATEGORY_ACCENTS.sport);
    expect(categoryAccent("unknown-cat")).toBe(CATEGORY_ACCENT_FALLBACK);
    expect(Object.keys(CATEGORY_ACCENTS)).toHaveLength(9);
  });

  it("polygonBounds returns the bounding box and its centre", () => {
    expect(polygonBounds("110,58 245,58 245,185 110,185")).toEqual({
      minX: 110,
      minY: 58,
      maxX: 245,
      maxY: 185,
      width: 135,
      height: 127,
      centre: { x: 178, y: 122 },
    });
    expect(polygonBounds("")).toEqual({
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
      centre: { x: 0, y: 0 },
    });
  });
});
