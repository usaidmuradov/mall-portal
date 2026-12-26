"use client";

import Link from "next/link";

type FloorOption = { number: number; label: string };

type MapFloorSwitchProps = {
  floors: FloorOption[];
  current: number;
  selectedStore: string;
  /** Access filter to keep across floors (Stage 6.6; "" when none). */
  access: string;
  label: string;
};

/** Floor buttons for the map page; switching floors records a `floor_switch` event. */
export default function MapFloorSwitch({
  floors,
  current,
  selectedStore,
  access,
  label,
}: MapFloorSwitchProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {floors.map((floor) => {
        const active = floor.number === current;
        const href = `/xarita?floor=${floor.number}${
          selectedStore !== "" ? `&store=${encodeURIComponent(selectedStore)}` : ""
        }${access !== "" ? `&access=${access}` : ""}`;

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
                ? "inline-flex h-10 items-center rounded-full bg-ink px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white"
                : "inline-flex h-10 items-center rounded-full border border-ink/15 bg-surface px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:border-ink hover:text-foreground"
            }
          >
            {floor.label}
          </Link>
        );
      })}
    </nav>
  );
}
