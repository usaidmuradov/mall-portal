import type { Lang } from "@/lib/i18n";

/** "24 dekabr" / "24 декабря". */
export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "ru" ? "ru-RU" : "uz-UZ", {
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
}

/** "1 299 000 so'm" / "1 299 000 сум" — UZS prices are whole numbers in the seed. */
export function formatMoney(amount: number, currency: string): string {
  const number = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${number} ${currency}`;
}

/**
 * Store Telegram value → safe href + display handle.
 * Accepts "@name", "name", "t.me/name" or a full "https://t.me/name" URL.
 */
export function telegramLink(value: string): { href: string; label: string } {
  const trimmed = value.trim();
  if (trimmed === "") return { href: "", label: "" };

  let href = trimmed;
  if (trimmed.startsWith("@")) {
    href = `https://t.me/${trimmed.slice(1)}`;
  } else if (!/^https?:\/\//i.test(trimmed)) {
    href = `https://t.me/${trimmed.replace(/^\/+/, "")}`;
  }

  const match = href.match(
    /^https?:\/\/(?:www\.)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)/i,
  );
  return { href, label: match ? `@${match[1]}` : trimmed };
}
