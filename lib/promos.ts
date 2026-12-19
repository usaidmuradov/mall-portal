export type PromoWindow = {
  isActive: boolean;
  startsAt: string;
  endsAt: string;
};

/**
 * Business rule for a live promo: enabled AND now inside [starts_at, ends_at].
 * The SQL query already filters; this second check keeps expired promos out
 * even if a query or a future admin screen misses the filter.
 */
export function isPromoActive(
  promo: PromoWindow,
  now: Date = new Date(),
): boolean {
  if (!promo.isActive) return false;
  const start = new Date(promo.startsAt).getTime();
  const end = new Date(promo.endsAt).getTime();
  const time = now.getTime();
  return start <= time && time <= end;
}
