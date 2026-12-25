"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";

import FeatureIcon from "@/components/map/FeatureIcon";
import { polygonBounds, type MapFeature, type MapZone } from "@/lib/map";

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
};

const OUTSIDE = "#e3e1d9";
const SLAB = "#efede8";
const CORRIDOR = "#e1ded5";

/** Centre the selected store at a readable zoom; no selection → full view. */
function focusView(instance: PanZoom, zones: MapZone[]) {
  try {
    instance.resetZoom();
    instance.center();
    const selected = zones.find((zone) => zone.selected);
    if (!selected) return;
    const bounds = polygonBounds(selected.polygon);
    instance.zoom(1.75);
    const sizes = instance.getSizes();
    instance.panBy({
      x: -(bounds.centre.x - 400) * sizes.realZoom,
      y: -(bounds.centre.y - 250) * sizes.realZoom,
    });
  } catch {
    // A pan/zoom failure must never break the map — keep the default view.
  }
}

/** Icon chip for one floor feature (stairs, lift, wc, parking, entrance…). */
function FeatureChip({ feature }: { feature: MapFeature }) {
  const bounds = polygonBounds(feature.polygon);
  const w = Math.max(42, Math.min(96, bounds.width - 8));
  const h = Math.max(22, Math.min(30, bounds.height - 8));
  const x = bounds.centre.x - w / 2;
  const y = bounds.centre.y - h / 2;
  const showLabel = h >= 28 && w >= 46 && feature.label !== "";
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <title>{feature.label}</title>
      <rect
        width={w}
        height={h}
        rx={Math.min(10, h / 2)}
        fill="#ffffff"
        fillOpacity="0.96"
        stroke="#0a0a0a"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      <svg
        x={(w - 14) / 2}
        y={showLabel ? 2 : (h - 14) / 2}
        width="14"
        height="14"
        viewBox="0 0 16 16"
        className="text-ink/75"
      >
        <FeatureIcon kind={feature.kind} />
      </svg>
      {showLabel && (
        <text
          x={w / 2}
          y={h - 5}
          textAnchor="middle"
          fontSize="7.4"
          letterSpacing="0.5"
          fill="#5c5c5c"
          className="font-mono uppercase"
        >
          {feature.label}
        </text>
      )}
    </g>
  );
}

/** Selected store: white name + category on the ink fill. */
function SelectedLabels({ zone }: { zone: MapZone }) {
  const b = polygonBounds(zone.polygon);
  return (
    <>
      <text
        x={b.centre.x}
        y={b.centre.y - 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="13.5"
        fontWeight={600}
        fill="#ffffff"
        className="pointer-events-none select-none font-display"
      >
        {zone.name}
      </text>
      {zone.categoryName !== "" && (
        <text
          x={b.centre.x}
          y={b.centre.y + 15}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="9"
          letterSpacing="1"
          fill="#ffffff"
          fillOpacity="0.7"
          className="pointer-events-none select-none font-mono uppercase"
        >
          {zone.categoryName}
        </text>
      )}
    </>
  );
}

/** Zone with a photo: the name sits in a white pill at the bottom edge. */
function PhotoZoneLabel({ zone }: { zone: MapZone }) {
  const b = polygonBounds(zone.polygon);
  return (
    <text
      x={b.centre.x}
      y={b.maxY - 12}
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

/** Zone without a photo: faint monogram + the store name. */
function MonoZoneLabel({ zone }: { zone: MapZone }) {
  const b = polygonBounds(zone.polygon);
  return (
    <>
      <text
        x={b.centre.x}
        y={b.centre.y - 10}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="32"
        fontWeight={700}
        fill="#0a0a0a"
        fillOpacity="0.14"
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

/** Zone without an active store: muted code label. */
function EmptyZoneLabel({ zone }: { zone: MapZone }) {
  const b = polygonBounds(zone.polygon);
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

/**
 * Inline SVG floor map with pan/zoom (Stage 6.5 redesign).
 * Two svg-pan-zoom details drive this markup (docs/decisions.md 2026-12-19):
 * 1. All map content sits inside ONE `<g>` — svg-pan-zoom adopts a single
 *    transform-less `<g>` child as its viewport, so React keeps owning every
 *    node (no removeChild errors on a floor switch).
 * 2. svg-pan-zoom REMOVES the svg `viewBox` attribute — the wrapper keeps the
 *    height with `aspect-[8/5]` and the svg fills it (`h-full w-full`).
 * Layers (bottom → top): outside → floor slab + wall → corridor/atrium fills →
 * feature chips → store zones (photo or monogram + category accent; ink fill
 * when selected).
 */
export default function FloorMap({
  zones,
  features,
  floorNumber,
  labels,
}: FloorMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panZoomRef = useRef<PanZoom | null>(null);
  const zonesRef = useRef(zones);
  const initialFloor = useRef(floorNumber);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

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
        // Keep default browser behaviour so the zone links still receive clicks.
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

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (
      start &&
      (Math.abs(event.clientX - start.x) > 6 ||
        Math.abs(event.clientY - start.y) > 6)
    ) {
      event.preventDefault();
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
              .map((zone) => (
                <clipPath key={zone.code} id={`zone-clip-${zone.code}`}>
                  <polygon points={zone.polygon} />
                </clipPath>
              ))}
          </defs>

          {/* Outside the building + the floor slab inside a 2px wall line. */}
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

          {/* Floor fills from floor_features: corridor band + central atrium. */}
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
                    strokeOpacity="0.18"
                    strokeWidth="1.5"
                  />
                  <text
                    x={feature.centre.x}
                    y={feature.centre.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    letterSpacing="3"
                    fill="#5c5c5c"
                    className="font-mono uppercase"
                  >
                    {feature.label}
                  </text>
                </g>
              );
            }
            return null;
          })}

          {/* Icon chips: stairs, escalator, lift, wc, parking, info, entrance/exit. */}
          {features
            .filter(
              (feature) =>
                feature.kind !== "corridor" && feature.kind !== "atrium",
            )
            .map((feature, index) => (
              <FeatureChip key={`${feature.kind}-${index}`} feature={feature} />
            ))}

          {/* Store zones: photo or monogram + category accent; ink when selected. */}
          {zones.map((zone) => {
            const b = polygonBounds(zone.polygon);
            const shape = (
              <>
                <polygon
                  points={zone.polygon}
                  className="zone-shape"
                  fill={
                    zone.selected
                      ? "#0a0a0a"
                      : zone.href
                        ? "#ffffff"
                        : "#e6e4dd"
                  }
                  stroke="#0a0a0a"
                  strokeOpacity={zone.selected ? 1 : zone.href ? 0.22 : 0.16}
                  strokeWidth={zone.selected ? 2.5 : 1.4}
                  strokeLinejoin="round"
                  strokeDasharray={zone.href ? undefined : "5 4"}
                />
                {!zone.selected && zone.photoUrl !== "" && (
                  <>
                    <image
                      href={zone.photoUrl}
                      x={b.minX}
                      y={b.minY}
                      width={b.width}
                      height={b.height}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#zone-clip-${zone.code})`}
                      className="pointer-events-none [filter:saturate(.4)_contrast(1.02)]"
                    />
                    <rect
                      x={b.minX + 6}
                      y={b.maxY - 26}
                      width={b.width - 12}
                      height={20}
                      rx={6}
                      fill="#ffffff"
                      fillOpacity="0.92"
                      className="pointer-events-none"
                    />
                  </>
                )}
                {zone.href && (
                  <line
                    x1={b.minX + 12}
                    x2={b.maxX - 12}
                    y1={b.minY + 8}
                    y2={b.minY + 8}
                    stroke={zone.selected ? "#ffffff" : zone.accent}
                    strokeWidth={4}
                    strokeLinecap="round"
                    opacity={zone.selected ? 0.85 : 0.9}
                    className="pointer-events-none"
                  />
                )}
                {zone.href ? (
                  zone.selected ? (
                    <SelectedLabels zone={zone} />
                  ) : zone.photoUrl !== "" ? (
                    <PhotoZoneLabel zone={zone} />
                  ) : (
                    <MonoZoneLabel zone={zone} />
                  )
                ) : (
                  <EmptyZoneLabel zone={zone} />
                )}
              </>
            );
            return zone.href ? (
              <Link
                key={zone.code}
                href={zone.href}
                onClick={handleLinkClick}
                aria-label={`${zone.name}${zone.categoryName ? ` — ${zone.categoryName}` : ""}`}
                className={`map-zone${zone.selected ? " is-selected" : ""}`}
              >
                <title>{zone.name}</title>
                {shape}
              </Link>
            ) : (
              <g key={zone.code} className="map-zone">
                {shape}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}


