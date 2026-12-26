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
  store: {
    slug: string;
    name: string;
    photoUrl?: string;
    categorySlug?: string;
    categoryName?: string;
  } | null;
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
  /** Store slug ("" for an empty zone) — for the quick-select chips. */
  slug: string;
  photoUrl: string;
  categoryName: string;
  /** Category accent hue (`CATEGORY_ACCENTS`; muted grey fallback). */
  accent: string;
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
    slug: zone.store?.slug ?? "",
    photoUrl: zone.store?.photoUrl ?? "",
    categoryName: zone.store?.categoryName ?? "",
    accent: categoryAccent(zone.store?.categorySlug ?? ""),
  }));
}

/* --------------------------- Stage 6.4: map data --------------------------- */

/**
 * Objects from `floor_features.kind` (non-store items of a floor plan).
 * `exit` and `info` were dropped after the 6.5 review (2026-12-25): a mall
 * entrance is used both ways, and an "info" block had no function.
 * `playground` and `lounge` (Stage 6.8 addendum) fill the open 8th slot on
 * floors 3–4 (the other floors have 8 stores there) — see migration
 * 20261226000001_amenity_features.sql.
 */
export const FEATURE_KINDS = [
  "entrance",
  "stairs",
  "escalator",
  "lift",
  "wc",
  "parking",
  "atrium",
  "corridor",
  "playground",
  "lounge",
] as const;
export type FeatureKind = (typeof FEATURE_KINDS)[number];

export type MapFeatureInput = {
  kind: FeatureKind;
  label: string;
  polygon: string;
};

export type MapFeature = MapFeatureInput & { centre: { x: number; y: number } };

/** Feature rows of one floor → rows with the label anchor (polygon centre). */
export function buildMapFeatures(rows: MapFeatureInput[]): MapFeature[] {
  return rows.map((row) => ({ ...row, centre: polygonCentre(row.polygon) }));
}

/* -------------------- Stage 6.6: access points and QR -------------------- */

/** Access-point kinds selectable above the map (route start filter). */
export const ACCESS_KINDS = [
  "entrance",
  "lift",
  "escalator",
  "stairs",
] as const;
export type AccessKind = (typeof ACCESS_KINDS)[number];

export type QrTarget = { id: string; kind: AccessKind; floor: number };

/**
 * QR demo ids encode the access point and the floor: `<kind>-f<floor>`
 * (`entrance-f1`, `lift-f2`, `escalator-f3`). Stairs are not in the QR set
 * (every floor has two of them); unknown ids return null.
 */
export function parseQrId(raw: string): QrTarget | null {
  const m = /^(entrance|lift|escalator)-f([1-9]\d*)$/.exec(raw.trim());
  if (!m) return null;
  return {
    id: `${m[1]}-f${m[2]}`,
    kind: m[1] as AccessKind,
    floor: Number(m[2]),
  };
}

export function isAccessKind(value: string): value is AccessKind {
  return (ACCESS_KINDS as readonly string[]).includes(value);
}

/** Nearest feature of one kind to a point — the route starts there (6.6). */
export function nearestFeature(
  features: MapFeature[],
  kind: AccessKind,
  point: { x: number; y: number },
): MapFeature | null {
  let best: MapFeature | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const feature of features) {
    if (feature.kind !== kind) continue;
    const distance = Math.hypot(
      feature.centre.x - point.x,
      feature.centre.y - point.y,
    );
    if (distance < bestDistance) {
      bestDistance = distance;
      best = feature;
    }
  }
  return best;
}

/**
 * Default access point of a floor: the entrance where one exists (floor 1),
 * otherwise the lift — the same behaviour routes had before 6.6.
 */
export function defaultAccessKind(features: MapFeature[]): AccessKind | null {
  for (const kind of ACCESS_KINDS) {
    if (features.some((feature) => feature.kind === kind)) return kind;
  }
  return null;
}

/** Validate a requested access kind against the floor; else the default. */
export function resolveAccessKind(
  features: MapFeature[],
  requested: string,
): AccessKind | null {
  if (
    isAccessKind(requested) &&
    features.some((feature) => feature.kind === requested)
  ) {
    return requested;
  }
  return defaultAccessKind(features);
}

/**
 * Category accent colours (Stage 6.4): the map stays monochrome-editorial;
 * these hues are only used as small accents (dots, strokes, legend), never as
 * large fills. Unknown slugs fall back to the muted grey.
 */
export const CATEGORY_ACCENTS: Record<string, string> = {
  "ayollar-kiyimi": "#B4536A",
  "erkaklar-kiyimi": "#2F5D8A",
  "bolalar-kiyimi": "#C98A2B",
  poyabzal: "#7A5230",
  kosmetika: "#A0568C",
  aksessuarlar: "#8A7B2F",
  sport: "#2E7D5B",
  "kafe-oziq-ovqat": "#B5562F",
  boshqa: "#5C5C5C",
};
export const CATEGORY_ACCENT_FALLBACK = "#5C5C5C";

export function categoryAccent(slug: string): string {
  return CATEGORY_ACCENTS[slug] ?? CATEGORY_ACCENT_FALLBACK;
}

export type PolygonBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centre: { x: number; y: number };
};

/** Bounding box of an SVG `points` string (for the auto-zoom of Stage 6.5). */
export function polygonBounds(points: string): PolygonBounds {
  const pairs = points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number))
    .filter((xy) => xy.length === 2 && xy.every((n) => Number.isFinite(n)));
  if (pairs.length === 0) {
    return {
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
      centre: { x: 0, y: 0 },
    };
  }
  const xs = pairs.map(([x]) => x);
  const ys = pairs.map(([, y]) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    centre: {
      x: Math.round((minX + maxX) / 2),
      y: Math.round((minY + maxY) / 2),
    },
  };
}

/** True when `points` is an axis-aligned rectangle → its box (rounded cards). */
export function polygonRect(
  points: string,
): { x: number; y: number; width: number; height: number } | null {
  const raw = points.trim().split(/\s+/);
  if (raw.length !== 4) return null;
  const pairs = raw.map((pair) => pair.split(",").map(Number));
  if (
    !pairs.every((xy) => xy.length === 2 && xy.every((n) => Number.isFinite(n)))
  ) {
    return null;
  }
  const xs = [...new Set(pairs.map(([x]) => x))].sort((a, b) => a - b);
  const ys = [...new Set(pairs.map(([, y]) => y))].sort((a, b) => a - b);
  if (xs.length !== 2 || ys.length !== 2) return null;
  const corners = new Set(pairs.map(([x, y]) => `${x},${y}`));
  if (corners.size !== 4) return null;
  return { x: xs[0], y: ys[0], width: xs[1] - xs[0], height: ys[1] - ys[0] };
}

/**
 * Walking route for the map (Stage 6.5, extended in 6.6): from a floor's
 * access point along the central corridor (y = 250), then straight into the
 * store zone. Only the bottom `entrance` uses the floor-1 aisle (x = 395);
 * every other access kind (lift, escalator, either stairs) first walks
 * vertically to the corridor line.
 */
export function buildRoute(
  zonePolygon: string,
  entry: { x: number; y: number },
  entryKind: FeatureKind = "entrance",
): string {
  const b = polygonBounds(zonePolygon);
  const cx = b.centre.x;
  const edgeY = b.centre.y < 250 ? b.maxY + 4 : b.minY - 4;
  const points: [number, number][] = [];
  if (entryKind === "entrance" && entry.y > 290) {
    // From the bottom entrance: up the aisle between store columns 2 and 3
    // (x = 395), then along the corridor to the store.
    points.push([entry.x, entry.y], [395, 445], [395, 250], [cx, 250], [cx, edgeY]);
  } else {
    // Access point beside the corridor (lift / escalator / stairs). Right-side
    // service blocks share one column (x 705–765, lift included) — step out to
    // its left edge (700) so the line never runs under the lift block.
    const laneX = entry.x > 700 ? 700 : entry.x;
    points.push([entry.x, entry.y]);
    if (entry.y === 250) {
      points.push([cx, 250], [cx, edgeY]);
    } else {
      if (entry.x !== laneX) points.push([laneX, entry.y]);
      points.push([laneX, 250], [cx, 250], [cx, edgeY]);
    }
  }
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

/**
 * Legend entries of a floor (Stage 6.5): one row per feature kind present,
 * in a stable order; `corridor` is a floor fill, not an icon chip, so it is
 * left out of the legend.
 */
export function legendFeatures(
  features: MapFeature[],
): { kind: FeatureKind; label: string }[] {
  const labels = new Map<FeatureKind, string>();
  for (const feature of features) {
    if (feature.kind === "corridor") continue;
    if (!labels.has(feature.kind)) labels.set(feature.kind, feature.label);
  }
  return FEATURE_KINDS.filter((kind) => labels.has(kind)).map((kind) => ({
    kind,
    label: labels.get(kind) ?? "",
  }));
}
