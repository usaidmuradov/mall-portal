import Link from "next/link";

import { getDictionary } from "@/lib/i18n";

const PHONE_HREF = "tel:+998712000000";
const TELEGRAM_HREF = "https://t.me/newmall_demo";

export default async function Footer() {
  const { t } = await getDictionary();

  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold uppercase tracking-[0.22em]">
            newmall
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            {t.footer.about}
          </p>
        </div>
        <div>
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">
            {t.footer.addressTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {t.footer.address}
          </p>
        </div>
        <div>
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">
            {t.footer.hoursTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            {t.footer.hours}
          </p>
        </div>
        <div>
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">
            {t.footer.contactTitle}
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm text-white/80">
            <li>
              <a
                href={PHONE_HREF}
                className="transition-colors hover:text-white"
              >
                {t.footer.phone}
              </a>
            </li>
            <li>
              <a
                href={TELEGRAM_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Telegram: {t.footer.telegram}
              </a>
            </li>
            <li>
              <Link href="/qr" className="transition-colors hover:text-white">
                {t.qr.footer}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 sm:px-6">
          {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
