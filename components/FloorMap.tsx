"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";

import type { MapZone } from "@/lib/map";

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
  floorNumber: number;
  labels: { zoomIn: string; zoomOut: string; reset: string; mapLabel: string };
};

/**
 * Inline SVG floor map with pan/zoom. Two svg-pan-zoom details drive this markup
 * (docs/decisions.md 2026-12-19):
 * 1. All map content sits inside ONE `<g>` — svg-pan-zoom adopts a single
 *    transform-less `<g>` child as its viewport and moves nothing, so React
 *    keeps owning every node (no removeChild errors on a floor switch).
 * 2. svg-pan-zoom REMOVES the svg `viewBox` attribute — the wrapper keeps the
 *    height with `aspect-[8/5]` and the svg fills it (`h-full w-full`).
 * The library itself is imported only in the browser.
 */
export default function FloorMap({ zones, floorNumber, labels }: FloorMapProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panZoomRef = useRef<PanZoom | null>(null);
  const initialFloor = useRef(floorNumber);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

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
    <div className="relative aspect-[8/5] overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => zoom("in")}
          aria-label={labels.zoomIn}
          className="grid size-9 place-items-center rounded-lg border border-border bg-surface text-lg font-medium leading-none hover:border-accent hover:text-accent"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoom("out")}
          aria-label={labels.zoomOut}
          className="grid size-9 place-items-center rounded-lg border border-border bg-surface text-lg font-medium leading-none hover:border-accent hover:text-accent"
        >
          −
        </button>
        <button
          type="button"
          onClick={() => zoom("reset")}
          aria-label={labels.reset}
          className="grid size-9 place-items-center rounded-lg border border-border bg-surface text-xs font-medium hover:border-accent hover:text-accent"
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
          <rect x="0" y="0" width="800" height="500" fill="#fafaf8" />
          {zones.map((zone) => (
            <g key={zone.code}>
              {zone.href ? (
                <Link href={zone.href} onClick={handleLinkClick}>
                  <title>{zone.name}</title>
                  <polygon
                    points={zone.polygon}
                    fill={zone.selected ? "#0b57d0" : "#ffffff"}
                    stroke={zone.selected ? "#0a4ab0" : "#cfcfca"}
                    strokeWidth={zone.selected ? 3.5 : 1.5}
                    className={
                      zone.selected
                        ? "cursor-pointer"
                        : "cursor-pointer transition-colors hover:fill-[#e8f0fe]"
                    }
                  />
                </Link>
              ) : (
                <polygon
                  points={zone.polygon}
                  fill="#f1f1ee"
                  stroke="#d9d9d4"
                  strokeWidth={1.5}
                />
              )}
              <text
                x={zone.centre.x}
                y={zone.centre.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="15"
                fontWeight={600}
                fill={zone.selected ? "#ffffff" : "#111111"}
                className="pointer-events-none select-none"
              >
                {zone.name}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
