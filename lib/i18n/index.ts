import { cookies } from "next/headers";

import { ru } from "./ru";
import { uz, type Dictionary } from "./uz";

export const LANGUAGES = ["uz", "ru"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const DEFAULT_LANG: Lang = "uz";
export const LANG_COOKIE = "lang";

export const dictionaries: Record<Lang, Dictionary> = { uz, ru };

export type { Dictionary };

export function isLang(value: unknown): value is Lang {
  return value === "uz" || value === "ru";
}

/** Read the `lang` cookie (Server Components only). Falls back to Uzbek Latin. */
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}

export async function getDictionary(): Promise<{ lang: Lang; t: Dictionary }> {
  const lang = await getLang();
  return { lang, t: dictionaries[lang] };
}

/** Fill `{name}` placeholders in a dictionary string. Unknown keys are left as they are. */
export function format(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}
