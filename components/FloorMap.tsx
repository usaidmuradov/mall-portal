"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

import FeatureIcon from "@/components/map/FeatureIcon";
import {
  buildRoute,
  nearestFeature,
  parseQrId,
  polygonBounds,
  polygonRect,
  type AccessKind,
  type MapFeature,
  type MapZone,
} from "@/lib/map";

type PanZoom = {
  zoomIn(): void;
  zoomOut(): void;
  resetZoom(): void;
  center(): void;
  resize(): void;
  destroy(): void;
};

type FloorMapProps = {
  zones: MapZone[];
  features: MapFeature[];
  floorNumber: number;
  /** Access filter chosen above the map (Stage 6.6); null → old defaults. */
  accessKind: AccessKind | null;
  /** QR id when the map was opened from a QR code (Stage 6.6); "" otherwise. */
  qr: string;
  labels: {
    zoomIn: string;
    zoomOut: string;
    reset: string;
    mapLabel: string;
    youAreHere: string;
  };
  onSelect: (slug: string) => void;
};

const OUTSIDE = "#e3e1d9";
const SLAB = "#efede8";
const CORRIDOR = "#e1ded5";
/** Route/selection colour: the site's ink (monochrome editorial palette). */
const INK = "#0a0a0a";

/**
 * Thumbnail for a map zone (Stage 6.9 performance pass): raw store photos are
 * 1200×800 (150–280 KB each) and a floor with 8 zones pulled ~1.7 MB on
 * mobile. A map block only needs a small image, so it is served through the
 * next/image optimizer at 256w (~10–15 KB webp).
 */
function mapPhotoHref(photoUrl: string): string {
  return `/_next/image?url=${encodeURIComponent(photoUrl)}&w=256&q=75`;
}

/**
 * Route start for the chosen access filter (Stage 6.6): the nearest feature
 * of that kind to the store (two stairs on a floor → the closer one). Falls
 * back to the pre-6.6 order when the floor has no such kind.
 */
function accessPoint(
  features: MapFeature[],
  kind: AccessKind | null,
  point: { x: number; y: number },
): MapFeature | null {
  const order: AccessKind[] = kind
    ? [kind, "entrance", "lift", "escalator", "stairs"]
    : ["entrance", "lift", "escalator", "stairs"];
  for (const candidate of order) {
    const found = nearestFeature(features, candidate, point);
    if (found) return found;
  }
  return null;
}

/**
 * Keep the full floor in view after a selection change: the accent ring and
 * the route line already single out the store, so no zoom-in is needed
 * (developer feedback 2026-12-25: the zoom was too much and hid the route).
 */
function resetView(instance: PanZoom) {
  try {
    instance.resetZoom();
    instance.center();
  } catch {
    // A pan/zoom failure must never break the map — keep the default view.
  }
}

/**
 * Uses the whole feature area as a block: soft fill + border, with the icon
 * and the visible label inside (feedback 2026-12-25: tiny icon-only chips
 * wasted the big service areas and were hard to read).
 */
function FeatureBlock({
  feature,
  highlight = false,
}: {
  feature: MapFeature;
  /** QR «you are here» ring (Stage 6.6). */
  highlight?: boolean;
}) {
  const b = polygonBounds(feature.polygon);
  const rect = polygonRect(feature.polygon);
  const label = feature.label;
  const wide = b.width >= b.height * 1.8;
  const strokeOpacity = highlight ? 1 : 0.14;
  const strokeWidth = highlight ? 2.5 : 1;
  const shape = rect ? (
    <rect
      x={rect.x}
      y={rect.y}
      width={rect.width}
      height={rect.height}
      rx={10}
      fill={CORRIDOR}
      stroke="#0a0a0a"
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
    />
  ) : (
    <polygon
      points={feature.polygon}
      fill={CORRIDOR}
      stroke="#0a0a0a"
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  );
  const totalWide = Math.min(b.width - 8, 19 + label.length * 5.2);
  const startX = b.centre.x - totalWide / 2;
  const iconOnly = feature.kind === "wc" || feature.kind === "lift";
  return (
    <g role="img" aria-label={label}>
      <title>{label}</title>
      {shape}
      {wide ? (
        <>
          <svg
            x={startX}
            y={b.centre.y - 7}
            width="14"
            height="14"
            viewBox="0 0 16 16"
            className="text-ink/70"
          >
            <FeatureIcon kind={feature.kind} />
          </svg>
          <text
            x={startX + 19}
            y={b.centre.y + 3.2}
            fontSize="9.5"
            fill="#3a3a38"
            className="font-mono uppercase"
          >
            {label}
          </text>
        </>
      ) : (
        <>
          {!iconOnly && (
            <svg
              x={b.centre.x - 8}
              y={b.centre.y - 18}
              width="16"
              height="16"
              viewBox="0 0 16 16"
              className="text-ink/70"
            >
              <FeatureIcon kind={feature.kind} />
            </svg>
          )}
          <text
            x={b.centre.x}
            y={iconOnly ? b.centre.y + 4 : b.centre.y + 9}
            textAnchor="middle"
            fontSize={iconOnly ? 12 : 8.6}
            fontWeight={iconOnly ? 700 : 400}
            letterSpacing="0.5"
            fill="#3a3a38"
            className="font-mono uppercase"
          >
            {label}
          </text>
        </>
      )}
    </g>
  );
}

/** Zone caption: bottom-pill name over photos, monogram otherwise. */
function ZoneText({ zone }: { zone: MapZone }) {
  const b = polygonBounds(zone.polygon);
  if (!zone.href) {
    return (
      <text
        x={b.centre.x}
        y={b.centre.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="12"
        fill="#5c5c5c"
        className="pointer-events-none select-none font-display"
      >
        {zone.name}
      </text>
    );
  }
  if (zone.photoUrl !== "") {
    return (
      <text
        x={b.centre.x}
        y={b.maxY - 13}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11.5"
        fontWeight={600}
        fill="#111111"
        className="pointer-events-none select-none font-display"
      >
        {zone.name}
      </text>
    );
  }
  return (
    <>
      <text
        x={b.centre.x}
        y={b.centre.y - 10}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="30"
        fontWeight={700}
        fill="#0a0a0a"
        fillOpacity="0.12"
        className="pointer-events-none select-none font-display"
      >
        {zone.name.charAt(0).toUpperCase()}
      </text>
      <text
        x={b.centre.x}
        y={b.centre.y + 16}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="12.5"
        fontWeight={600}
        fill="#111111"
        className="pointer-events-none select-none font-display"
      >
        {zone.name}
      </text>
    </>
  );
}

/**
 * Inline SVG floor map with pan/zoom (Stage 6.5 redesign).
 * Two svg-pan-zoom details drive this markup (docs/decisions.md 2026-12-19):
 * 1. All map content sits inside ONE `<g>` — svg-pan-zoom adopts a single
 *    transform-less `<g>` child as its viewport, so React keeps owning every
 *    node (no removeChild errors on a floor switch).
 * 2. svg-pan-zoom REMOVES the svg `viewBox` attribute — the wrapper keeps the
 *    height with `aspect-[8/5]` and the svg fills it (`h-full w-full`).
 * Layers: outside → floor slab + wall → corridor/atrium fills → feature chips
 * → route line (selected store) → store cards (rounded, photo or monogram +
 * accent dot; accent ring when selected).
 */
export default function FloorMap({
  zones,
  features,
  floorNumber,
  accessKind,
  qr,
  labels,
  onSelect,
}: FloorMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panZoomRef = useRef<PanZoom | null>(null);
  const initialFloor = useRef(floorNumber);
  const initialQr = useRef(qr);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  const selected = zones.find((zone) => zone.selected) ?? null;
  const entry = selected
    ? accessPoint(features, accessKind, selected.centre)
    : null;
  const route =
    selected && entry
      ? buildRoute(selected.polygon, entry.centre, entry.kind)
      : "";
  // QR «you are here» marker (Stage 6.6): the access feature of the QR kind.
  const qrKind = qr !== "" ? (parseQrId(qr)?.kind ?? null) : null;
  const qrFeature =
    qrKind !== null
      ? (features.find((feature) => feature.kind === qrKind) ?? null)
      : null;
  const destBounds = selected ? polygonBounds(selected.polygon) : null;
  const destY = destBounds
    ? destBounds.centre.y < 250
      ? destBounds.maxY + 4
      : destBounds.minY - 4
    : 0;

  useEffect(() => {
    let cancelled = false;
    let instance: PanZoom | null = null;

    void import("svg-pan-zoom").then((mod) => {
      const svgPanZoom = mod.default;
      if (cancelled || !svgRef.current) return;
      instance = svgPanZoom(svgRef.current, {
        panEnabled: true,
        zoomEnabled: true,
        dblClickZoomEnabled: false,
        controlIconsEnabled: false,
        fit: true,
        center: true,
        minZoom: 0.6,
        maxZoom: 6,
        // Keep default browser behaviour so zone clicks still work.
        preventMouseEventsDefault: false,
      }) as unknown as PanZoom;
      panZoomRef.current = instance;
      resetView(instance);
    });

    const handleResize = () => {
      panZoomRef.current?.resize();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
      try {
        instance?.destroy();
      } catch {
        // svg-pan-zoom can throw when the node has already been removed.
      }
      panZoomRef.current = null;
    };
  }, []);

  useEffect(() => {
    const panZoom = panZoomRef.current;
    if (panZoom) resetView(panZoom);
  }, [zones, floorNumber]);

  useEffect(() => {
    // map_open — one event per map view (not on every re-render).
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "map_open",
        payload: {
          floor: initialFloor.current,
          ...(initialQr.current !== "" ? { qr: initialQr.current } : {}),
        },
      }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  const zoom = (action: "in" | "out" | "reset") => {
    const panZoom = panZoomRef.current;
    if (!panZoom) return;
    if (action === "in") panZoom.zoomIn();
    else if (action === "out") panZoom.zoomOut();
    else {
      panZoom.resetZoom();
      panZoom.center();
    }
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    dragStart.current = { x: event.clientX, y: event.clientY };
  };

  const handleZoneClick = (
    event: MouseEvent<SVGGElement>,
    slug: string,
  ) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (
      start &&
      (Math.abs(event.clientX - start.x) > 6 ||
        Math.abs(event.clientY - start.y) > 6)
    ) {
      return;
    }
    onSelect(slug);
  };

  const handleZoneKey = (
    event: KeyboardEvent<SVGGElement>,
    slug: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(slug);
    }
  };

  return (
    <div className="relative aspect-[8/5] overflow-hidden rounded-2xl border-2 border-ink/15 bg-[#e3e1d9]">
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => zoom("in")}
          aria-label={labels.zoomIn}
          className="grid size-9 place-items-center rounded-full border border-ink/15 bg-surface text-lg font-medium leading-none transition-colors hover:border-ink"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoom("out")}
          aria-label={labels.zoomOut}
          className="grid size-9 place-items-center rounded-full border border-ink/15 bg-surface text-lg font-medium leading-none transition-colors hover:border-ink"
        >
          −
        </button>
        <button
          type="button"
          onClick={() => zoom("reset")}
          aria-label={labels.reset}
          className="grid size-9 place-items-center rounded-full border border-ink/15 bg-surface text-xs font-medium transition-colors hover:border-ink"
        >
          ⟲
        </button>
      </div>

      {qrFeature && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] shadow-card">
          <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
          {labels.youAreHere} · {qrFeature.label}
        </div>
      )}

      <svg
        ref={svgRef}
        width={800}
        height={500}
        viewBox="0 0 800 500"
        role="img"
        aria-label={labels.mapLabel}
        onPointerDown={handlePointerDown}
        className="block h-full w-full touch-none select-none"
      >
        {/* The single <g> is svg-pan-zoom's viewport — keep it as the only child. */}
        <g>
          <defs>
            {zones
              .filter((zone) => zone.photoUrl !== "")
              .map((zone) => {
                const b = polygonBounds(zone.polygon);
                return (
                  <clipPath key={zone.code} id={`zone-clip-${zone.code}`}>
                    <rect
                      x={b.minX + 6}
                      y={b.minY + 6}
                      width={b.width - 12}
                      height={b.height - 36}
                      rx={9}
                    />
                  </clipPath>
                );
              })}
          </defs>

          {/* Outside + floor slab inside a 2px wall line. */}
          <rect x="0" y="0" width="800" height="500" fill={OUTSIDE} />
          <rect
            x="28"
            y="20"
            width="744"
            height="460"
            rx="16"
            fill={SLAB}
            stroke="#0a0a0a"
            strokeOpacity="0.35"
            strokeWidth="2"
          />

          {/* Corridor fill + central atrium (from floor_features). */}
          {features.map((feature, index) => {
            if (feature.kind === "corridor") {
              return (
                <polygon
                  key={`corridor-${index}`}
                  points={feature.polygon}
                  fill={CORRIDOR}
                />
              );
            }
            if (feature.kind === "atrium") {
              // Label near the top edge: the route line runs along y = 250
              // and used to cross the label in the middle (feedback 2026-12-25).
              const atriumBounds = polygonBounds(feature.polygon);
              return (
                <g key={`atrium-${index}`} className="pointer-events-none">
                  <title>{feature.label}</title>
                  <polygon
                    points={feature.polygon}
                    fill="#ffffff"
                    stroke="#0a0a0a"
                    strokeOpacity="0.14"
                    strokeWidth="1.5"
                  />
                  <text
                    x={feature.centre.x}
                    y={atriumBounds.minY + 26}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="10"
                    letterSpacing="3"
                    fill="#8a8a86"
                    className="font-mono uppercase"
                  >
                    {feature.label}
                  </text>
                </g>
              );
            }
            return null;
          })}

          {/* Animated route from the floor entry point to the selected store.
              Drawn BEFORE the feature blocks so their labels stay readable. */}
          {route !== "" && destBounds && (
            <g className="pointer-events-none">
              <polyline
                points={route}
                fill="none"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
                className="map-route"
              />
              <circle
                cx={destBounds.centre.x}
                cy={destY}
                r={5}
                fill={INK}
                stroke="#ffffff"
                strokeWidth={2}
              />
            </g>
          )}

          {/* Service blocks (stairs, escalator, lift, wc, parking, info…). */}
          {features
            .filter(
              (feature) =>
                feature.kind !== "corridor" && feature.kind !== "atrium",
            )
            .map((feature, index) => (
              <FeatureBlock
                key={`${feature.kind}-${index}`}
                feature={feature}
                highlight={qrKind !== null && feature.kind === qrKind}
              />
            ))}

          {/* Store cards: rounded white cards, photo inset + accent dot. */}
          {zones.map((zone) => {
            const rect = polygonRect(zone.polygon);
            const b = polygonBounds(zone.polygon);
            const body = (
              <>
                {rect ? (
                  <rect
                    className="zone-shape"
                    x={rect.x}
                    y={rect.y}
                    width={rect.width}
                    height={rect.height}
                    rx={12}
                    fill={zone.href ? "#ffffff" : "#e6e4dd"}
                    stroke="#0a0a0a"
                    strokeOpacity={zone.href ? 0.16 : 0.2}
                    strokeWidth={1.4}
                    strokeDasharray={zone.href ? undefined : "5 4"}
                  />
                ) : (
                  <polygon
                    className="zone-shape"
                    points={zone.polygon}
                    fill={zone.href ? "#ffffff" : "#e6e4dd"}
                    stroke="#0a0a0a"
                    strokeOpacity={zone.href ? 0.16 : 0.2}
                    strokeWidth={1.4}
                    strokeLinejoin="round"
                    strokeDasharray={zone.href ? undefined : "5 4"}
                  />
                )}
                {zone.href && zone.photoUrl !== "" && (
                  <image
                    href={mapPhotoHref(zone.photoUrl)}
                    x={b.minX + 6}
                    y={b.minY + 6}
                    width={b.width - 12}
                    height={b.height - 36}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#zone-clip-${zone.code})`}
                    className="pointer-events-none [filter:saturate(.45)_contrast(1.02)]"
                  />
                )}
                {zone.href && (
                  <circle
                    cx={b.minX + 16}
                    cy={b.minY + 16}
                    r={4}
                    fill={zone.accent}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    className="pointer-events-none"
                  />
                )}
                <ZoneText zone={zone} />
              </>
            );
            return zone.href ? (
              <g
                key={zone.code}
                role="button"
                tabIndex={0}
                aria-label={`${zone.name}${zone.categoryName ? ` — ${zone.categoryName}` : ""}`}
                aria-pressed={zone.selected}
                className={`map-zone${zone.selected ? " is-selected" : ""}`}
                onClick={(event) => handleZoneClick(event, zone.slug)}
                onKeyDown={(event) => handleZoneKey(event, zone.slug)}
              >
                <title>
                  {`${zone.name}${zone.categoryName ? ` · ${zone.categoryName}` : ""}`}
                </title>
                {body}
              </g>
            ) : (
              <g key={zone.code} className="map-zone">
                {body}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}


