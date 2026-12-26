import { getImageProps } from "next/image";
import Link from "next/link";

import Reveal from "@/components/Reveal";
import SearchBox from "@/components/SearchBox";
import SearchEventTracker from "@/components/SearchEventTracker";
import { POPULAR_QUERIES } from "@/lib/home";
import { format } from "@/lib/i18n";
import type { Dictionary, Lang } from "@/lib/i18n";

type HomeHeroProps = {
  t: Dictionary;
  lang: Lang;
  storesCount: number;
  hasImage: boolean;
  hasMobileImage: boolean;
  hasVideo: boolean;
  stats: { label: string; value: number }[];
};

const IMAGE_FILTER = "[filter:saturate(.55)_contrast(1.02)]";

/**
 * Home hero (Stage 6.8, docs/DESIGN_6.8.md §2). With the developer's photo in
 * `public/images/mall/hero.jpg` the hero is the dark full-bleed visual: photo
 * (mobile crop below 640px), optional video from md up and an ink scrim under
 * white text. Without the file it is the previous light hero.
 * The photo is the LCP image: `getImageProps` gives art direction via
 * `<picture>` and an eager, high-priority request (Next 16 replaced the
 * deprecated `priority` prop with `preload` / `loading`).
 */
export default function HomeHero({
  t,
  lang,
  storesCount,
  hasImage,
  hasMobileImage,
  hasVideo,
  stats,
}: HomeHeroProps) {
  const dark = hasImage;
  // Default quality (75) on purpose: Next 16 only allows the configured
  // `images.qualities` list (default [75]) — any other `q` returns 400.
  const common = {
    alt: "",
    sizes: "100vw",
    loading: "eager" as const,
  };
  const desktopProps = getImageProps({
    ...common,
    src: "/images/mall/hero.jpg",
    width: 2000,
    height: 1125,
  }).props;
  const fallbackProps = hasMobileImage
    ? getImageProps({
        ...common,
        src: "/images/mall/hero-mobile.jpg",
        width: 900,
        height: 1125,
      }).props
    : desktopProps;

  return (
    <section
      className={
        dark
          ? "hero-on-dark relative overflow-hidden bg-ink text-white"
          : "border-b border-border bg-surface"
      }
    >
      {dark && (
        <>
          <picture>
            <source media="(min-width: 640px)" srcSet={desktopProps.srcSet} />
            <img
              {...fallbackProps}
              alt=""
              fetchPriority="high"
              className={`absolute inset-0 size-full object-cover ${IMAGE_FILTER}`}
            />
          </picture>
          {hasVideo && (
            <video
              className={`hero-video absolute inset-0 hidden size-full object-cover md:block ${IMAGE_FILTER}`}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/mall/hero.jpg"
              aria-hidden="true"
              tabIndex={-1}
            >
              <source src="/video/hero.mp4" type="video/mp4" />
            </video>
          )}
          <div aria-hidden="true" className="absolute inset-0 bg-ink/60" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20"
          />
          {/* Bottom fade into the white visit strip — no hard dark-to-white cut. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-surface sm:h-32"
          />
        </>
      )}

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pb-32 sm:pt-20">
        <Reveal eager>
          <p
            className={`font-mono text-[11px] font-medium uppercase tracking-[0.2em] ${
              dark ? "text-white/70" : "text-muted"
            }`}
          >
            {format(t.home.badge, { count: storesCount })}
          </p>
          <h1
            className={`mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl ${
              dark ? "text-white" : ""
            }`}
          >
            {t.home.heroTitle}
          </h1>
          <p
            className={`mt-5 max-w-xl text-base sm:text-lg ${
              dark ? "text-white/75" : "text-muted"
            }`}
          >
            {t.home.heroSubtitle}
          </p>
        </Reveal>

        <Reveal delay={120} eager>
          <form
            action="/dokonlar"
            method="get"
            role="search"
            className="mt-8 flex max-w-2xl items-center gap-2 rounded-full border border-ink/15 bg-surface p-1.5 text-foreground shadow-card transition-colors focus-within:border-ink focus-within:ring-2 focus-within:ring-white/70"
          >
            <label htmlFor="home-q" className="sr-only">
              {t.home.searchPlaceholder}
            </label>
            <SearchBox
              id="home-q"
              placeholder={t.home.searchPlaceholder}
              label={t.home.searchPlaceholder}
              lang={lang}
              clearLabel={t.catalog.reset}
              wrapperClassName="relative min-w-0 flex-1"
              inputClassName="h-11 w-full rounded-full bg-transparent px-4 text-sm outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
            >
              {t.home.searchButton}
            </button>
            <SearchEventTracker />
          </form>

          <div className="mt-4 flex max-w-2xl flex-wrap items-center gap-2">
            <span
              className={`font-mono text-[10px] font-medium uppercase tracking-[0.16em] ${
                dark ? "text-white/60" : "text-muted"
              }`}
            >
              {t.home.popularLabel}
            </span>
            {POPULAR_QUERIES.map((word) => (
              <Link
                key={word}
                href={`/dokonlar?q=${encodeURIComponent(word)}`}
                className={`inline-flex h-9 items-center rounded-full border px-3 text-[13px] transition-colors sm:h-8 ${
                  dark
                    ? "border-white/25 bg-white/10 text-white hover:bg-white hover:text-ink"
                    : "border-ink/15 bg-surface text-foreground hover:border-ink hover:bg-ink hover:text-white"
                }`}
              >
                {word}
              </Link>
            ))}
          </div>
        </Reveal>

        <Reveal delay={200} eager>
          <dl
            className={`mt-10 grid max-w-2xl grid-cols-3 gap-6 border-t pt-6 ${
              dark ? "border-white/15" : "border-border"
            }`}
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt
                  className={`font-mono text-[11px] font-medium uppercase tracking-[0.18em] ${
                    dark ? "text-white/60" : "text-muted"
                  }`}
                >
                  {stat.label}
                </dt>
                <dd
                  className={`mt-1.5 font-display text-3xl font-semibold tracking-tight ${
                    dark ? "text-white" : ""
                  }`}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
