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
