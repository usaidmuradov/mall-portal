import type { Metadata } from "next";
import Link from "next/link";

import Reveal from "@/components/Reveal";
import { pillGhostSm } from "@/components/pill";
import { format, getDictionary } from "@/lib/i18n";

type QrItem = {
  id: string;
  kind: "entrance" | "lift" | "escalator";
  floor: number;
};

/** QR demo set (Stage 6.6, docs/DESIGN_6.6.md §4.1): 9 codes. */
const QR_ITEMS: QrItem[] = [1, 2, 3, 4].flatMap((floor) => [
  ...(floor === 1
    ? [{ id: "entrance-f1", kind: "entrance" as const, floor }]
    : []),
  { id: `lift-f${floor}`, kind: "lift" as const, floor },
  { id: `escalator-f${floor}`, kind: "escalator" as const, floor },
]);

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.qr.title} — newmall` };
}

export default async function QrPage() {
  const { t } = await getDictionary();
  const floors = [...new Set(QR_ITEMS.map((item) => item.floor))];
  const kindLabel = (kind: QrItem["kind"]) =>
    kind === "entrance"
      ? t.qr.kindEntrance
      : kind === "lift"
        ? t.qr.kindLift
        : t.qr.kindEscalator;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
      <Reveal eager>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall / qr
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.qr.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">{t.qr.hint}</p>
      </Reveal>

      {floors.map((floor) => (
        <section
          key={floor}
          className="mt-10"
          aria-labelledby={`qr-floor-${floor}`}
        >
          <div className="border-t border-border pt-4">
            <h2
              id={`qr-floor-${floor}`}
              className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted"
            >
              {format(t.qr.floor, { floor })}
            </h2>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QR_ITEMS.filter((item) => item.floor === floor).map((item) => {
              const floorLabel = format(t.qr.floor, { floor: item.floor });
              const label = kindLabel(item.kind);
              return (
                <li
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-card"
                >
                  <div className="rounded-xl border border-ink/10 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated static SVG */}
                    <img
                      src={`/qr/${item.id}.svg`}
                      alt={`QR: ${label}, ${floorLabel}`}
                      width={148}
                      height={148}
                      className="mx-auto block h-auto w-full max-w-[148px]"
                    />
                  </div>
                  <p className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                    {label} · {floorLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/xarita?qr=${item.id}`} className={pillGhostSm}>
                      {t.qr.open} →
                    </Link>
                    <a
                      href={`/qr/${item.id}.svg`}
                      download
                      className="text-xs text-muted underline underline-offset-4 transition-colors hover:text-foreground"
                    >
                      {t.qr.download}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
