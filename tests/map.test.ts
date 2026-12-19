import { describe, expect, it } from "vitest";

import { buildMapZones, polygonCentre } from "@/lib/map";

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
