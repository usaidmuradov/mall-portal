"use client";

import Link from "next/link";

type FloorOption = { number: number; label: string };

type MapFloorSwitchProps = {
  floors: FloorOption[];
  current: number;
  selectedStore: string;
  label: string;
};

/** Floor buttons for the map page; switching floors records a `floor_switch` event. */
export default function MapFloorSwitch({
  floors,
  current,
  selectedStore,
  label,
}: MapFloorSwitchProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {floors.map((floor) => {
        const active = floor.number === current;
        const href = `/xarita?floor=${floor.number}${
          selectedStore !== "" ? `&store=${encodeURIComponent(selectedStore)}` : ""
        }`;

        return (
          <Link
            key={floor.number}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              if (active) return;
              void fetch("/api/events", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  type: "floor_switch",
                  payload: { floor: floor.number },
                }),
                keepalive: true,
              }).catch(() => {});
            }}
            className={
              active
                ? "rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white"
                : "rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent"
            }
          >
            {floor.label}
          </Link>
        );
      })}
    </nav>
  );
}
