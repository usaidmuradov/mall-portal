"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import FloorMap from "@/components/FloorMap";
import { pillPrimary } from "@/components/pill";
import {
  categoryAccent,
  type AccessKind,
  type MapFeature,
  type MapZone,
} from "@/lib/map";
import type { MapSearchResult } from "@/lib/map-search";

type MapExplorerProps = {
  floorNumber: number;
  zones: MapZone[];
  features: MapFeature[];
  initialSelectedSlug: string;
  /** Access filter chosen above the map (Stage 6.6). */
  accessKind: AccessKind | null;
  /**
   * Explicit `?access=` from the URL ("" while the floor default is in use) —
   * only this travels in links so each floor keeps its own default.
   */
  accessParam: string;
  /** QR id when the map was opened from a QR code (Stage 6.6); "" otherwise. */
  qr: string;
  /** Stage 6.7: the search panel replaces the floor list when active. */
  searchActive: boolean;
  searchResults: MapSearchResult[];
  labels: {
    zoomIn: string;
    zoomOut: string;
    reset: string;
    mapLabel: string;
    pickHint: string;
    storeList: string;
    clearSelection: string;
    routeFrom: string;
    viewStore: string;
    floorSuffix: string;
    youAreHere: string;
    searchResults: string;
    searchEmpty: string;
    clearSearch: string;
  };
};

/**
 * Map + side panel (Stage 6.5 polish): selecting a store (map card or the
 * floor list) highlights it with an accent ring, draws the route from the
 * floor entry point and shows its card; the URL keeps `?floor&store` in sync
 * so a selection can be shared, and «Tanlovni bekor qilish» clears it.
 */
export default function MapExplorer({
  floorNumber,
  zones,
  features,
  initialSelectedSlug,
  accessKind,
  accessParam,
  qr,
  searchActive,
  searchResults,
  labels,
}: MapExplorerProps) {
  const router = useRouter();
  // Selection without an effect: the pick is keyed by the URL-derived props,
  // so a new floor / a Back navigation falls back to `initialSelectedSlug`.
  const navKey = `${floorNumber}|${initialSelectedSlug}|${accessParam}|${qr}`;
  const [picked, setPicked] = useState<{ key: string; slug: string } | null>(
    null,
  );
  const selectedSlug = picked?.key === navKey ? picked.slug : initialSelectedSlug;
  const accessQuery = accessParam !== "" ? `&access=${accessParam}` : "";
  // Keep the QR «you are here» marker while picking a store on the same floor.
  const qrQuery = qr !== "" ? `&qr=${encodeURIComponent(qr)}` : "";

  const viewZones = zones.map((zone) => ({
    ...zone,
    selected: zone.slug !== "" && zone.slug === selectedSlug,
  }));
  const selectedZone = viewZones.find((zone) => zone.selected) ?? null;
  const storeZones = viewZones.filter((zone) => zone.slug !== "");
  const entryFeature =
    (accessKind
      ? features.find((feature) => feature.kind === accessKind)
      : null) ??
    features.find((feature) => feature.kind === "entrance") ??
    features.find((feature) => feature.kind === "lift") ??
    features.find((feature) => feature.kind === "escalator") ??
    null;

  const select = (slug: string) => {
    setPicked({ key: navKey, slug });
    router.replace(
      `/xarita?floor=${floorNumber}&store=${encodeURIComponent(slug)}${accessQuery}${qrQuery}`,
      { scroll: false },
    );
  };

  const clear = () => {
    setPicked({ key: navKey, slug: "" });
    router.replace(`/xarita?floor=${floorNumber}${accessQuery}${qrQuery}`, {
      scroll: false,
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_272px] lg:items-start">
      <FloorMap
        zones={viewZones}
        features={features}
        floorNumber={floorNumber}
        accessKind={accessKind}
        qr={qr}
        labels={{
          zoomIn: labels.zoomIn,
          zoomOut: labels.zoomOut,
          reset: labels.reset,
          mapLabel: labels.mapLabel,
          youAreHere: labels.youAreHere,
        }}
        onSelect={select}
      />

      <aside className="flex flex-col gap-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          {selectedZone ? (
            <div>
              {selectedZone.photoUrl !== "" ? (
                <span className="relative block h-32 w-full overflow-hidden rounded-xl bg-[#eceae4]">
                  <Image
                    src={selectedZone.photoUrl}
                    alt=""
                    fill
                    sizes="272px"
                    loading="eager"
                    className="object-cover [filter:saturate(.55)_contrast(1.02)]"
                  />
                </span>
              ) : (
                <span className="grid h-32 w-full place-items-center rounded-xl border border-dashed border-border font-display text-4xl font-semibold text-muted">
                  {selectedZone.name.charAt(0).toUpperCase()}
                </span>
              )}
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {[
                  selectedZone.categoryName,
                  `${floorNumber}-${labels.floorSuffix}`,
                  selectedZone.code.toUpperCase(),
                ]
                  .filter((part) => part !== "")
                  .join(" · ")}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-tight">
                {selectedZone.name}
              </h2>
              {entryFeature && (
                <p className="mt-2 text-xs text-muted">
                  {labels.routeFrom.replace("{from}", entryFeature.label)}
                </p>
              )}
              {selectedZone.href && (
                <Link
                  href={selectedZone.href}
                  className={`${pillPrimary} mt-4 w-full justify-center`}
                >
                  {labels.viewStore} →
                </Link>
              )}
              <button
                type="button"
                onClick={clear}
                className="mt-2 w-full text-center text-xs text-muted underline underline-offset-4 transition-colors hover:text-foreground"
              >
                {labels.clearSelection}
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted">{labels.pickHint}</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              {searchActive
                ? `${labels.searchResults} (${searchResults.length})`
                : `${labels.storeList} (${storeZones.length})`}
            </p>
            {searchActive && (
              <Link
                href={`/xarita?floor=${floorNumber}${accessQuery}`}
                className="text-xs text-muted underline underline-offset-4 transition-colors hover:text-foreground"
              >
                {labels.clearSearch}
              </Link>
            )}
          </div>
          {searchActive ? (
            searchResults.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{labels.searchEmpty}</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-1.5">
                {searchResults.map((result) => {
                  const active = result.slug === selectedSlug;
                  return (
                    <li key={result.slug}>
                      <Link
                        href={`/xarita?floor=${result.floorNumber}&store=${encodeURIComponent(result.slug)}${accessQuery}`}
                        aria-current={active ? "true" : undefined}
                        className={
                          active
                            ? "flex w-full items-center justify-between gap-2 rounded-lg border border-ink/30 bg-surface-muted px-3 py-2 text-left text-sm font-medium"
                            : "flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition-colors hover:border-ink/15 hover:bg-surface-muted"
                        }
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full"
                            style={{
                              backgroundColor: categoryAccent(result.categorySlug),
                            }}
                          />
                          <span className="truncate">{result.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                          {result.floorNumber}-{labels.floorSuffix} ·{" "}
                          {result.zoneCode.toUpperCase()}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )
          ) : (
            <ul className="mt-3 flex flex-col gap-1.5">
              {storeZones.map((zone) => (
                <li key={zone.code}>
                  <button
                    type="button"
                    onClick={() => select(zone.slug)}
                    aria-pressed={zone.selected}
                    className={
                      zone.selected
                        ? "flex w-full items-center gap-2 rounded-lg border border-accent/60 bg-accent-soft px-3 py-2 text-left text-sm font-medium"
                        : "flex w-full items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition-colors hover:border-ink/15 hover:bg-surface-muted"
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: zone.accent }}
                    />
                    <span className="truncate">{zone.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
