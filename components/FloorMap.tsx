"use client";

import { useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

import FeatureIcon from "@/components/map/FeatureIcon";
import {
  buildRoute,
  polygonBounds,
  polygonRect,
  type MapFeature,
  type MapZone,
} from "@/lib/map";

type PanZoom = {
  zoomIn(): void;
  zoomOut(): void;
  zoom(zoomLevel?: number): void;
  panBy(delta: { x: number; y: number }): void;
  resetZoom(): void;
  center(): void;
  resize(): void;
  destroy(): void;
  getSizes(): {
    width: number;
    height: number;
    realZoom: number;
    viewBox: { x: number; y: number; width: number; height: number };
  };
};

type FloorMapProps = {
  zones: MapZone[];
  features: MapFeature[];
  floorNumber: number;
  labels: { zoomIn: string; zoomOut: string; reset: string; mapLabel: string };
  onSelect: (slug: string) => void;
};

const OUTSIDE = "#e3e1d9";
const SLAB = "#efede8";
const CORRIDOR = "#e1ded5";
const ACCENT = "#0B57D0";

/** Access point of the floor for the route line: entrance, else lift/escalator. */
function entryPoint(features: MapFeature[]): MapFeature | null {
  return (
    features.find((feature) => feature.kind === "entrance") ??
    features.find((feature) => feature.kind === "lift") ??
    features.find((feature) => feature.kind === "escalator") ??
    null
  );
}

/** Centre the selected store at a readable zoom; no selection → full view. */
function focusView(instance: PanZoom, zones: MapZone[]) {
  try {
    instance.resetZoom();
    instance.center();
    const selected = zones.find((zone) => zone.selected);
    if (!selected) return;
    const bounds = polygonBounds(selected.polygon);
    instance.zoom(1.6);
    const sizes = instance.getSizes();
    instance.panBy({
      x: -(bounds.centre.x - 400) * sizes.realZoom,
      y: -(bounds.centre.y - 250) * sizes.realZoom,
    });
  } catch {
    // A pan/zoom failure must never break the map — keep the default view.
  }
}

/** Compact icon chip; the label appears on hover / keyboard focus (CSS tip). */
function FeatureChip({ feature }: { feature: MapFeature }) {
  const bounds = polygonBounds(feature.polygon);
  const w = Math.max(30, Math.min(44, bounds.width - 8));
  const h = Math.max(22, Math.min(34, bounds.height - 8));
  const x = bounds.centre.x - w / 2;
  const y = bounds.centre.y - h / 2;
  const tipWidth = Math.max(34, feature.label.length * 4.7 + 14);
  return (
    <g
      transform={`translate(${x}, ${y})`}
      className="feature-chip"
      tabIndex={0}
      role="img"
      aria-label={feature.label}
    >
      <title>{feature.label}</title>
      <rect
        width={w}
        height={h}
        rx={Math.min(10, h / 2)}
        fill="#ffffff"
        stroke="#0a0a0a"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <svg
        x={(w - 16) / 2}
        y={(h - 16) / 2}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        className="text-ink/75"
      >
        <FeatureIcon kind={feature.kind} />
      </svg>
      <g
        className="chip-tip"
        transform={`translate(${w / 2 - tipWidth / 2}, -22)`}
      >
        <rect
          width={tipWidth}
          height="17"
          rx="8.5"
          fill="#0a0a0a"
          fillOpacity="0.92"
        />
        <text
          x={tipWidth / 2}
          y="11.5"
          textAnchor="middle"
          fontSize="8.5"
          fill="#ffffff"
          className="font-mono"
        >
          {feature.label}
        </text>
      </g>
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
  labels,
  onSelect,
}: FloorMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panZoomRef = useRef<PanZoom | null>(null);
  const zonesRef = useRef(zones);
  const initialFloor = useRef(floorNumber);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  const selected = zones.find((zone) => zone.selected) ?? null;
  const entry = entryPoint(features);
  const route =
    selected && entry ? buildRoute(selected.polygon, entry.centre) : "";
  const destBounds = selected ? polygonBounds(selected.polygon) : null;
  const destY = destBounds
    ? destBounds.centre.y < 250
      ? destBounds.maxY + 4
      : destBounds.minY - 4
    : 0;

  useEffect(() => {
    zonesRef.current = zones;
  }, [zones]);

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
      focusView(instance, zonesRef.current);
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
    if (panZoom) focusView(panZoom, zones);
  }, [zones, floorNumber]);

  useEffect(() => {
    // map_open — one event per map view (not on every re-render).
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "map_open",
        payload: { floor: initialFloor.current },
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
                    y={feature.centre.y}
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

          {/* Icon chips (label on hover/focus): stairs, escalator, lift, wc… */}
          {features
            .filter(
              (feature) =>
                feature.kind !== "corridor" && feature.kind !== "atrium",
            )
            .map((feature, index) => (
              <FeatureChip key={`${feature.kind}-${index}`} feature={feature} />
            ))}

          {/* Animated route from the floor entry point to the selected store. */}
          {route !== "" && entry && destBounds && (
            <g className="pointer-events-none">
              <polyline
                points={route}
                fill="none"
                stroke={ACCENT}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.9}
                className="map-route"
              />
              <circle
                cx={entry.centre.x}
                cy={entry.centre.y}
                r={5}
                fill={ACCENT}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <circle
                cx={destBounds.centre.x}
                cy={destY}
                r={5}
                fill={ACCENT}
                stroke="#ffffff"
                strokeWidth={2}
              />
            </g>
          )}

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
                    href={zone.photoUrl}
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
                  {zone.name}
                  {zone.categoryName ? ` · ${zone.categoryName}` : ""}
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


