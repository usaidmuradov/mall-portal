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
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:h-14 sm:flex-nowrap sm:py-0">
        <Link
          href="/"
          className="order-1 flex items-center gap-2 font-semibold tracking-tight"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-accent text-sm font-bold text-white"
          >
            n
          </span>
          <span className="text-sm sm:text-base">newmall</span>
        </Link>

        <nav
          aria-label={t.nav.label}
          className="order-3 flex w-full items-center gap-4 overflow-x-auto text-sm sm:order-2 sm:w-auto sm:gap-6"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 py-1 hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="order-2 sm:order-3">
          <LangSwitcher lang={lang} />
        </div>
      </div>
    </header>
  );
}
