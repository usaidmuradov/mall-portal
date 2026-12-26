import Link from "next/link";

import FeatureIcon from "@/components/map/FeatureIcon";
import type { AccessKind } from "@/lib/map";

type AccessOption = { kind: AccessKind; label: string };

type MapAccessFilterProps = {
  floor: number;
  store: string;
  current: AccessKind | null;
  options: AccessOption[];
  label: string;
};

const chip =
  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:h-8";

/**
 * Access-point filter above the map (Stage 6.6): links keep the state in the
 * URL (`?access=lift|escalator|stairs|entrance`) and the route starts at the
 * nearest feature of the chosen kind. Icons appear from `sm` up; on 360px
 * the text-only chips fit one row (docs/DESIGN_6.6.md §3.2).
 */
export default function MapAccessFilter({
  floor,
  store,
  current,
  options,
  label,
}: MapAccessFilterProps) {
  if (options.length === 0) return null;

  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {options.map((option) => {
        const active = option.kind === current;
        const href = `/xarita?floor=${floor}${
          store !== "" ? `&store=${encodeURIComponent(store)}` : ""
        }&access=${option.kind}`;

        return (
          <Link
            key={option.kind}
            href={href}
            aria-current={active ? "true" : undefined}
            className={
              active
                ? `${chip} border-ink bg-ink text-white`
                : `${chip} border-ink/15 bg-surface text-muted hover:border-ink hover:text-foreground`
            }
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="hidden size-3.5 sm:block"
            >
              <FeatureIcon kind={option.kind} />
            </svg>
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}
