import Link from "next/link";

import LangSwitcher from "@/components/LangSwitcher";
import { getDictionary } from "@/lib/i18n";

export default async function Header() {
  const { lang, t } = await getDictionary();

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/dokonlar", label: t.nav.stores },
    { href: "/xarita", label: t.nav.map },
    { href: "/aksiyalar", label: t.nav.promos },
  ];

  return (
    <header className="sticky top-0 z-30">
      <div className="border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-lg font-semibold uppercase tracking-[0.22em]"
          >
            newmall<span className="text-accent">.</span>
          </Link>

          <LangSwitcher lang={lang} />
        </div>
      </div>

      <nav aria-label={t.nav.label} className="bg-ink text-white">
        <div className="mx-auto flex h-11 w-full max-w-6xl items-center gap-6 overflow-x-auto px-4 sm:gap-8 sm:px-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
