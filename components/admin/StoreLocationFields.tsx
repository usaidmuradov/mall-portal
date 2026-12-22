"use client";

import { useState } from "react";

import SelectField from "./SelectField";
import { adminLabel } from "./styles";

export type ZoneOption = { value: string; label: string; floor: string };

type StoreLocationFieldsProps = {
  floorLabel: string;
  zoneLabel: string;
  chooseLabel: string;
  zoneNoneLabel: string;
  zoneNoFreeLabel: string;
  zoneMapHint: string;
  floors: { value: string; label: string }[];
  zones: ZoneOption[];
  floorDefault: string;
  zoneDefault: string;
};

/**
 * Floor + zone pair for the store form: a zone belongs to one floor and one
 * store, so the two dropdowns are linked — choosing a zone selects its floor,
 * and the zone list shows only zones of the chosen floor (free or own).
 * `saveStoreAction` re-checks zone.floor_id === floor_id on the server.
 */
export default function StoreLocationFields({
  floorLabel,
  zoneLabel,
  chooseLabel,
  zoneNoneLabel,
  zoneNoFreeLabel,
  zoneMapHint,
  floors,
  zones,
  floorDefault,
  zoneDefault,
}: StoreLocationFieldsProps) {
  const [floor, setFloor] = useState(() => {
    if (zoneDefault !== "") {
      const zone = zones.find((option) => option.value === zoneDefault);
      if (zone) return zone.floor;
    }
    return floorDefault;
  });
  const [zone, setZone] = useState(zoneDefault);

  const zonesForFloor = zones.filter((option) => option.floor === floor);

  const handleFloor = (next: string) => {
    setFloor(next);
    const zoneStillValid = zones.some(
      (option) => option.value === zone && option.floor === next,
    );
    if (!zoneStillValid) setZone("");
  };

  const handleZone = (next: string) => {
    setZone(next);
    if (next !== "") {
      const picked = zones.find((option) => option.value === next);
      if (picked) setFloor(picked.floor);
    }
  };

  const hint =
    zonesForFloor.length === 0
      ? `${zoneNoFreeLabel} ${zoneMapHint}`
      : zoneMapHint;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="store-floor" className={adminLabel}>
            {floorLabel}
          </label>
          <SelectField
            id="store-floor"
            name="floor_id"
            ariaLabel={floorLabel}
            placeholder={chooseLabel}
            value={floor}
            onChange={handleFloor}
            options={floors}
          />
        </div>
        <div>
          <label htmlFor="store-zone" className={adminLabel}>
            {zoneLabel}
          </label>
          <SelectField
            id="store-zone"
            name="zone_id"
            ariaLabel={zoneLabel}
            value={zone}
            onChange={handleZone}
            options={[
              { value: "", label: zoneNoneLabel },
              ...zonesForFloor,
            ]}
          />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">{hint}</p>
    </div>
  );
}
