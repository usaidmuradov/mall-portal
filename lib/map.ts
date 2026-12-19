/** SVG `points` attribute ("x,y x,y …") → a point near the middle (vertex average). */
export function polygonCentre(points: string): { x: number; y: number } {
  const pairs = points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number))
    .filter((xy) => xy.length === 2 && xy.every((n) => Number.isFinite(n)));

  if (pairs.length === 0) return { x: 0, y: 0 };

  const sum = pairs.reduce(
    (acc, [x, y]) => ({ x: acc.x + x, y: acc.y + y }),
    { x: 0, y: 0 },
  );
  return {
    x: Math.round(sum.x / pairs.length),
    y: Math.round(sum.y / pairs.length),
  };
}

export type MapZoneInput = {
  code: string;
  polygon: string;
  store: { slug: string; name: string } | null;
};

export type MapZone = {
  code: string;
  polygon: string;
  /** Store name when the zone has a store, otherwise the zone code. */
  name: string;
  /** Store card link for the zone (null when the zone has no active store). */
  href: string | null;
  selected: boolean;
  centre: { x: number; y: number };
};

/** Zones of a floor → SVG polygons with store links and the selected highlight. */
export function buildMapZones(
  zones: MapZoneInput[],
  selectedSlug: string,
): MapZone[] {
  return zones.map((zone) => ({
    code: zone.code,
    polygon: zone.polygon,
    name: zone.store ? zone.store.name : zone.code.toUpperCase(),
    href: zone.store ? `/dokonlar/${zone.store.slug}` : null,
    selected: zone.store !== null && zone.store.slug === selectedSlug,
    centre: polygonCentre(zone.polygon),
  }));
}
