import type { Metadata } from "next";

import MapAccessFilter from "@/components/MapAccessFilter";
import MapExplorer from "@/components/MapExplorer";
import MapFloorSwitch from "@/components/MapFloorSwitch";
import Reveal from "@/components/Reveal";
import { format, getDictionary } from "@/lib/i18n";
import {
  ACCESS_KINDS,
  buildMapFeatures,
  buildMapZones,
  defaultAccessKind,
  isAccessKind,
  parseQrId,
} from "@/lib/map";
import {
  getCategories,
  getFloorFeatures,
  getFloorZones,
  getFloors,
  getStoreFloor,
  searchMapStores,
} from "@/lib/queries";

type MapSearchParams = {
  floor?: string | string[];
  store?: string | string[];
  access?: string | string[];
  qr?: string | string[];
  q?: string | string[];
  category?: string | string[];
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
  const qrTarget = parseQrId(single(params.qr));

  const floors = await getFloors(lang);
  const floorNumbers = floors.map((floor) => floor.number);
  // `?store=slug` without a valid floor opens the store's own floor (unknown
  // slug highlights nothing); a QR id names its floor too; an explicit valid
  // floor wins so the tabs keep working.
  const storeFloor =
    selectedStore !== "" ? await getStoreFloor(selectedStore) : null;
  const qrFloor =
    qrTarget !== null && floorNumbers.includes(qrTarget.floor)
      ? qrTarget.floor
      : null;
  const floorNumber = floorNumbers.includes(requestedFloor)
    ? requestedFloor
    : (qrFloor ?? storeFloor ?? floorNumbers[0] ?? 1);

  const searchQuery = single(params.q).trim();
  const searchCategory = single(params.category).trim();
  const searchActive = searchQuery !== "" || searchCategory !== "";

  const [zoneRows, featureRows, categories, searchResults] = await Promise.all([
    getFloorZones(lang, floorNumber),
    getFloorFeatures(lang, floorNumber),
    getCategories(lang),
    searchActive
      ? searchMapStores(lang, searchQuery, searchCategory)
      : Promise.resolve([]),
  ]);
  const zones = buildMapZones(zoneRows, selectedStore);
  const features = buildMapFeatures(featureRows);
  const initialSelectedSlug = zones.some(
    (zone) => zone.slug === selectedStore && selectedStore !== "",
  )
    ? selectedStore
    : "";
  const storeCount = zones.filter((zone) => zone.slug !== "").length;
  // Access-point filter and QR demo (Stage 6.6): a valid `?qr=` id sets the
  // floor and the access kind, and marks the block with the «you are here» ring.
  const qrActive =
    qrTarget !== null &&
    qrTarget.floor === floorNumber &&
    features.some((feature) => feature.kind === qrTarget.kind)
      ? qrTarget
      : null;
  // Only an explicit, valid `?access=` travels between floors (Stage 6.6 fix):
  // each floor keeps its own default — «Kirish» on floor 1, «Lift» above.
  const accessParamRaw = single(params.access).trim();
  const explicitAccess =
    isAccessKind(accessParamRaw) &&
    features.some((feature) => feature.kind === accessParamRaw)
      ? accessParamRaw
      : "";
  const accessKind = qrActive
    ? qrActive.kind
    : explicitAccess !== ""
      ? explicitAccess
      : defaultAccessKind(features);
  const accessOptions = ACCESS_KINDS.map((kind) => ({
    kind,
    label: features.find((feature) => feature.kind === kind)?.label ?? "",
  })).filter((option) => option.label !== "");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
      <Reveal eager>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall / {t.nav.map}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.map.title}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-muted">{t.map.hint}</p>
          </div>
          <MapFloorSwitch
            floors={floors.map((floor) => ({
              number: floor.number,
              label: `${floor.number}-${t.map.floorSuffix}`,
            }))}
            current={floorNumber}
            selectedStore=""
            access={explicitAccess}
            label={t.map.floorNavLabel}
          />
        </div>
      </Reveal>

      <Reveal delay={100} className="mt-4">
        <form
          method="get"
          action="/xarita"
          role="search"
          className="mb-3 grid gap-2 rounded-2xl border border-border bg-surface p-2 shadow-card sm:grid-cols-[minmax(0,1fr)_200px_auto] sm:items-center"
        >
          <input
            id="map-q"
            name="q"
            type="search"
            defaultValue={searchQuery}
            placeholder={t.map.searchPlaceholder}
            aria-label={t.map.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink"
          />
          <select
            name="category"
            defaultValue={searchCategory}
            aria-label={t.catalog.categoryLabel}
            className="h-10 w-full rounded-xl border border-ink/15 bg-surface px-3 text-sm outline-none transition-colors focus:border-ink"
          >
            <option value="">{t.catalog.categoryAll}</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-10 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
          >
            {t.catalog.searchButton}
          </button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            {floorNumber}-{t.map.floorSuffix} ·{" "}
            {format(t.map.floorInfo, { count: storeCount })}
          </p>
          <MapAccessFilter
            floor={floorNumber}
            store={initialSelectedSlug}
            current={accessKind}
            options={accessOptions}
            label={t.map.accessLabel}
          />
        </div>
        <MapExplorer
          floorNumber={floorNumber}
          zones={zones}
          features={features}
          initialSelectedSlug={initialSelectedSlug}
          accessKind={accessKind}
          accessParam={explicitAccess}
          qr={qrActive?.id ?? ""}
          searchActive={searchActive}
          searchResults={searchResults}
          labels={{
            zoomIn: t.map.zoomIn,
            zoomOut: t.map.zoomOut,
            reset: t.map.reset,
            mapLabel: `${t.map.title} — ${floorNumber}-${t.map.floorSuffix}`,
            pickHint: t.map.pickHint,
            storeList: t.map.storeList,
            clearSelection: t.map.clearSelection,
            routeFrom: t.map.routeFrom,
            viewStore: t.home.viewStore,
            floorSuffix: t.map.floorSuffix,
            youAreHere: t.map.youAreHere,
            searchResults: t.map.searchResults,
            searchEmpty: t.map.searchEmpty,
            clearSearch: t.map.clearSearch,
          }}
        />
      </Reveal>
    </div>
  );
}
