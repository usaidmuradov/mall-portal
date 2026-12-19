import Link from "next/link";

import LangSwitcher from "@/components/LangSwitcher";
import { getDictionary } from "@/lib/i18n";

export default async function Header() {
  const { lang, t } = await getDictionary();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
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
          className="flex items-center gap-3 text-sm sm:gap-6"
        >
          <Link href="/" className="py-1 hover:text-accent">
            {t.nav.home}
          </Link>
          <Link href="/dokonlar" className="py-1 hover:text-accent">
            {t.nav.stores}
          </Link>
        </nav>

        <LangSwitcher lang={lang} />
      </div>
    </header>
  );
}
