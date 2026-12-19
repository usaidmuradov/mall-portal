import type { Metadata } from "next";
import Link from "next/link";

import FloorMap from "@/components/FloorMap";
import MapFloorSwitch from "@/components/MapFloorSwitch";
import { getDictionary } from "@/lib/i18n";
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

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t.map.title}</h1>
          <p className="mt-2 max-w-xl text-muted">{t.map.hint}</p>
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

      {selectedZone?.href ? (
        <p className="mt-4 rounded-xl border border-accent bg-accent-soft px-4 py-3 text-sm">
          <span className="font-medium">{selectedZone.name}</span>{" "}
          <Link
            href={selectedZone.href}
            className="font-medium text-accent hover:text-accent-dark"
          >
            — {t.home.viewStore} →
          </Link>
        </p>
      ) : null}

      <div className="mt-6">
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
      </div>
    </div>
  );
}
