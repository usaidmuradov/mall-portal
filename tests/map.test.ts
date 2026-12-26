import { describe, expect, it } from "vitest";

import {
  ACCESS_KINDS,
  buildMapFeatures,
  buildMapZones,
  buildRoute,
  CATEGORY_ACCENT_FALLBACK,
  CATEGORY_ACCENTS,
  categoryAccent,
  defaultAccessKind,
  FEATURE_KINDS,
  legendFeatures,
  nearestFeature,
  parseQrId,
  polygonBounds,
  polygonCentre,
  polygonRect,
  resolveAccessKind,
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

  it("covers the ten feature kinds (with the 6.8 amenities) and dropped exit/info", () => {
    expect(FEATURE_KINDS).toHaveLength(10);
    expect(FEATURE_KINDS).toContain("parking");
    expect(FEATURE_KINDS).toContain("corridor");
    expect(FEATURE_KINDS).toContain("entrance");
    expect(FEATURE_KINDS).toContain("playground");
    expect(FEATURE_KINDS).toContain("lounge");
    expect(FEATURE_KINDS).not.toContain("exit");
    expect(FEATURE_KINDS).not.toContain("info");
  });

  it("categoryAccent maps known categories and falls back to muted grey", () => {
    expect(categoryAccent("sport")).toBe(CATEGORY_ACCENTS.sport);
    expect(categoryAccent("unknown-cat")).toBe(CATEGORY_ACCENT_FALLBACK);
    expect(Object.keys(CATEGORY_ACCENTS)).toHaveLength(9);
  });

  it("carries the store slug, photo and category accent on a zone", () => {
    const [zone] = buildMapZones(
      [
        {
          code: "f1-z08",
          polygon: "545,315 680,315 680,442 545,442",
          store: {
            slug: "sport-faol",
            name: "Sport Faol",
            photoUrl: "/images/stores/sport-faol.jpg",
            categorySlug: "sport",
            categoryName: "Sport",
          },
        },
        {
          code: "f1-z09",
          polygon: "110,58 245,58 245,185 110,185",
          store: null,
        },
      ],
      "sport-faol",
    );
    expect(zone.slug).toBe("sport-faol");
    expect(zone.photoUrl).toBe("/images/stores/sport-faol.jpg");
    expect(zone.categoryName).toBe("Sport");
    expect(zone.accent).toBe(CATEGORY_ACCENTS.sport);
    expect(zone.selected).toBe(true);
    const empty = buildMapZones(
      [{ code: "f1-z10", polygon: "110,58 245,58 245,185 110,185", store: null }],
      "",
    )[0];
    expect(empty.accent).toBe(CATEGORY_ACCENT_FALLBACK);
    expect(empty.slug).toBe("");
  });

  it("legendFeatures keeps unique kinds in a stable order without corridor", () => {
    const features = buildMapFeatures([
      { kind: "corridor", label: "Koridor", polygon: "35,210 765,210 765,290 35,290" },
      { kind: "wc", label: "WC", polygon: "35,300 95,300 95,390 35,390" },
      { kind: "atrium", label: "Atrium", polygon: "330,170 470,170 500,200 500,300 470,330 330,330 300,300 300,200" },
      { kind: "lift", label: "Lift", polygon: "705,215 765,215 765,285 705,285" },
      { kind: "stairs", label: "Zinapoya", polygon: "35,58 95,58 95,150 35,150" },
      { kind: "wc", label: "WC", polygon: "35,300 95,300 95,390 35,390" },
    ]);
    expect(legendFeatures(features)).toEqual([
      { kind: "stairs", label: "Zinapoya" },
      { kind: "lift", label: "Lift" },
      { kind: "wc", label: "WC" },
      { kind: "atrium", label: "Atrium" },
    ]);
  });

  it("polygonRect recognises axis-aligned rectangles only", () => {
    expect(polygonRect("110,58 245,58 245,185 110,185")).toEqual({
      x: 110,
      y: 58,
      width: 135,
      height: 127,
    });
    expect(polygonRect("40,40 210,40 210,170 bad 40,170")).toBeNull();
    expect(
      polygonRect("330,170 470,170 500,200 500,300 470,330 330,330"),
    ).toBeNull();
  });

  it("buildRoute goes from the entrance aisle and from a corridor access point", () => {
    const bottomZone = "110,315 245,315 245,442 110,442";
    expect(buildRoute(bottomZone, { x: 400, y: 465 })).toBe(
      "400,465 395,445 395,250 178,250 178,311",
    );
    const topZone = "255,58 390,58 390,185 255,185";
    expect(buildRoute(topZone, { x: 735, y: 250 })).toBe(
      "735,250 323,250 323,189",
    );
  });

  it("buildRoute steps out of the right service column, avoiding the lift block", () => {
    const topZone = "255,58 390,58 390,185 255,185";
    expect(buildRoute(topZone, { x: 735, y: 122 }, "escalator")).toBe(
      "735,122 700,122 700,250 323,250 323,189",
    );
    expect(buildRoute(topZone, { x: 735, y: 379 }, "stairs")).toBe(
      "735,379 700,379 700,250 323,250 323,189",
    );
    // The lift is already on the corridor line (y = 250) — no detour needed.
    expect(buildRoute(topZone, { x: 735, y: 250 }, "lift")).toBe(
      "735,250 323,250 323,189",
    );
    // The left-side stairs stay in their own column.
    expect(buildRoute(topZone, { x: 65, y: 122 }, "stairs")).toBe(
      "65,122 65,250 323,250 323,189",
    );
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

describe("Stage 6.6 access point helpers", () => {
  const floorOne = buildMapFeatures([
    { kind: "entrance", label: "Kirish", polygon: "350,452 450,452 450,478 350,478" },
    { kind: "lift", label: "Lift", polygon: "705,205 765,205 765,295 705,295" },
    { kind: "escalator", label: "Eskalator", polygon: "705,77 765,77 765,167 705,167" },
    { kind: "stairs", label: "Zinapoya", polygon: "35,77 95,77 95,167 35,167" },
    { kind: "stairs", label: "Zinapoya", polygon: "705,334 765,334 765,424 705,424" },
  ]);
  const upperFloor = floorOne.filter((feature) => feature.kind !== "entrance");

  it("lists the selectable access kinds", () => {
    expect(ACCESS_KINDS).toEqual(["entrance", "lift", "escalator", "stairs"]);
  });

  it("defaults floor 1 to the entrance and other floors to the lift", () => {
    expect(defaultAccessKind(floorOne)).toBe("entrance");
    expect(defaultAccessKind(upperFloor)).toBe("lift");
    expect(defaultAccessKind([])).toBeNull();
  });

  it("resolves a requested kind only when the floor has it", () => {
    expect(resolveAccessKind(floorOne, "stairs")).toBe("stairs");
    expect(resolveAccessKind(floorOne, "escalator")).toBe("escalator");
    expect(resolveAccessKind(upperFloor, "entrance")).toBe("lift");
    expect(resolveAccessKind(floorOne, "nope")).toBe("entrance");
    expect(resolveAccessKind([], "lift")).toBeNull();
  });

  it("nearestFeature picks the closest access point of the kind", () => {
    expect(nearestFeature(floorOne, "stairs", { x: 600, y: 120 })?.centre).toEqual({
      x: 735,
      y: 379,
    });
    expect(nearestFeature(floorOne, "stairs", { x: 150, y: 380 })?.centre).toEqual({
      x: 65,
      y: 122,
    });
    expect(nearestFeature(floorOne, "lift", { x: 600, y: 120 })?.centre).toEqual({
      x: 735,
      y: 250,
    });
    expect(nearestFeature(floorOne, "escalator", { x: 600, y: 120 })?.centre).toEqual({
      x: 735,
      y: 122,
    });
  });

  it("parseQrId accepts the generated ids only", () => {
    expect(parseQrId("lift-f2")).toEqual({ id: "lift-f2", kind: "lift", floor: 2 });
    expect(parseQrId("entrance-f1")).toEqual({
      id: "entrance-f1",
      kind: "entrance",
      floor: 1,
    });
    expect(parseQrId("escalator-f4")?.floor).toBe(4);
    expect(parseQrId("stairs-f2")).toBeNull();
    expect(parseQrId("lift-f0")).toBeNull();
    expect(parseQrId("lift-x")).toBeNull();
    expect(parseQrId("")).toBeNull();
  });
});

