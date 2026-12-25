import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import FloorMap from "@/components/FloorMap";
import MapFloorSwitch from "@/components/MapFloorSwitch";
import Reveal from "@/components/Reveal";
import FeatureIcon from "@/components/map/FeatureIcon";
import { pillGhost, pillGhostSm, pillPrimary } from "@/components/pill";
import { format, getDictionary } from "@/lib/i18n";
import { buildMapFeatures, buildMapZones, legendFeatures } from "@/lib/map";
import {
  getFloorFeatures,
  getFloorZones,
  getFloors,
  getStoreFloor,
} from "@/lib/queries";

type MapSearchParams = {
  floor?: string | string[];
  store?: string | string[];
};

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.map.title} — newmall` };
}

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<MapSearchParams>;
}) {
  const { lang, t } = await getDictionary();
  const params = await searchParams;
  const requestedFloor = Number.parseInt(single(params.floor), 10);
  const selectedStore = single(params.store).trim();

  const floors = await getFloors(lang);
  const floorNumbers = floors.map((floor) => floor.number);
  // Stage 6.5: `?store=slug` without a valid floor opens the store's own floor
  // (an unknown slug highlights nothing); an explicit valid floor wins, so the
  // floor tabs keep working while a store is selected.
  const storeFloor =
    selectedStore !== "" ? await getStoreFloor(selectedStore) : null;
  const floorNumber = floorNumbers.includes(requestedFloor)
    ? requestedFloor
    : (storeFloor ?? floorNumbers[0] ?? 1);

  const [zoneRows, featureRows] = await Promise.all([
    getFloorZones(lang, floorNumber),
    getFloorFeatures(lang, floorNumber),
  ]);
  const zones = buildMapZones(zoneRows, selectedStore);
  const features = buildMapFeatures(featureRows);
  const legend = legendFeatures(features);
  const selectedZone = zones.find((zone) => zone.selected) ?? null;
  const quickZones = zones.filter((zone) => zone.slug !== "");
  const storeCount = quickZones.length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal eager>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall / {t.nav.map}
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.map.title}
            </h1>
            <p className="mt-3 max-w-xl text-muted">{t.map.hint}</p>
          </div>
          <MapFloorSwitch
            floors={floors.map((floor) => ({
              number: floor.number,
              label: `${floor.number}-${t.map.floorSuffix}`,
            }))}
            current={floorNumber}
            selectedStore={selectedStore}
            label={t.map.floorNavLabel}
          />
        </div>
      </Reveal>

      <Reveal delay={100} className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            {floorNumber}-{t.map.floorSuffix} ·{" "}
            {format(t.map.floorInfo, { count: storeCount })}
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {legend.map((item) => (
              <li key={item.kind} className="flex items-center gap-2">
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="size-3.5 text-ink/70"
                >
                  <FeatureIcon kind={item.kind} />
                </svg>
                {item.label}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block size-3 rounded-[3px] border border-ink/25 bg-white"
              />
              {t.map.legendStore}
            </li>
            <li className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block size-3 rounded-[3px] bg-ink"
              />
              {t.map.legendSelected}
            </li>
          </ul>
        </div>

        {selectedZone?.href && (
          <div className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card">
            {selectedZone.photoUrl !== "" ? (
              <span className="relative block h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-[#eceae4]">
                <Image
                  src={selectedZone.photoUrl}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover [filter:saturate(.55)_contrast(1.02)]"
                />
              </span>
            ) : (
              <span className="grid h-16 w-24 shrink-0 place-items-center rounded-xl border border-dashed border-border font-display text-2xl font-semibold text-muted">
                {selectedZone.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {[
                  selectedZone.categoryName,
                  `${floorNumber}-${t.map.floorSuffix}`,
                  selectedZone.code.toUpperCase(),
                ]
                  .filter((part) => part !== "")
                  .join(" · ")}
              </p>
              <p className="mt-1 font-display text-xl font-semibold tracking-tight">
                {selectedZone.name}
              </p>
            </div>
            <Link href={selectedZone.href} className={pillGhost}>
              {t.home.viewStore} →
            </Link>
          </div>
        )}

        <FloorMap
          zones={zones}
          features={features}
          floorNumber={floorNumber}
          labels={{
            zoomIn: t.map.zoomIn,
            zoomOut: t.map.zoomOut,
            reset: t.map.reset,
            mapLabel: `${t.map.title} — ${floorNumber}-${t.map.floorSuffix}`,
          }}
        />

        {quickZones.length > 0 && (
          <div className="mt-5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              {t.map.quickPick}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {quickZones.map((zone) => (
                <li key={zone.code}>
                  <Link
                    href={`/xarita?floor=${floorNumber}&store=${encodeURIComponent(zone.slug)}`}
                    aria-current={zone.selected ? "true" : undefined}
                    className={zone.selected ? pillPrimary : pillGhostSm}
                  >
                    {zone.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>
    </div>
  );
}
