import type { Metadata } from "next";
import Link from "next/link";

import FloorMap from "@/components/FloorMap";
import MapFloorSwitch from "@/components/MapFloorSwitch";
import Reveal from "@/components/Reveal";
import { format, getDictionary } from "@/lib/i18n";
import { buildMapZones } from "@/lib/map";
import { getFloorZones, getFloors } from "@/lib/queries";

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
  const floorNumber = floorNumbers.includes(requestedFloor)
    ? requestedFloor
    : (floorNumbers[0] ?? 1);

  const zoneRows = await getFloorZones(lang, floorNumber);
  const zones = buildMapZones(zoneRows, selectedStore);
  const selectedZone = zones.find((zone) => zone.selected);
  const storeCount = zones.filter((zone) => zone.href !== null).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall<span className="text-accent">.</span> / {t.nav.map}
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
          <ul className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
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

        {selectedZone?.href ? (
          <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-ink px-4 py-3 text-sm text-white">
            <span className="font-medium">{selectedZone.name}</span>
            <Link
              href={selectedZone.href}
              className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] underline decoration-white/40 underline-offset-4 transition-colors hover:text-white/80"
            >
              {t.home.viewStore} →
            </Link>
          </p>
        ) : null}

        <FloorMap
          zones={zones}
          floorNumber={floorNumber}
          labels={{
            zoomIn: t.map.zoomIn,
            zoomOut: t.map.zoomOut,
            reset: t.map.reset,
            mapLabel: `${t.map.title} — ${floorNumber}-${t.map.floorSuffix}`,
          }}
        />
      </Reveal>
    </div>
  );
}
