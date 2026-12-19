import { getDictionary } from "@/lib/i18n";

const PHONE_HREF = "tel:+998712000000";
const TELEGRAM_HREF = "https://t.me/newmall_demo";

export default async function Footer() {
  const { t } = await getDictionary();

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-semibold">newmall</p>
          <p className="mt-2 text-muted">{t.footer.about}</p>
        </div>
        <div>
          <h2 className="font-semibold">{t.footer.addressTitle}</h2>
          <p className="mt-2 text-muted">{t.footer.address}</p>
        </div>
        <div>
          <h2 className="font-semibold">{t.footer.hoursTitle}</h2>
          <p className="mt-2 text-muted">{t.footer.hours}</p>
        </div>
        <div>
          <h2 className="font-semibold">{t.footer.contactTitle}</h2>
          <ul className="mt-2 space-y-1 text-muted">
            <li>
              <a href={PHONE_HREF} className="hover:text-accent">
                {t.footer.phone}
              </a>
            </li>
            <li>
              <a
                href={TELEGRAM_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                Telegram: {t.footer.telegram}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto w-full max-w-5xl px-4 py-4 text-xs text-muted">
          {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
