"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { isLang, LANG_COOKIE } from "@/lib/i18n";

/**
 * Server Action behind the language switcher: stores the choice in an
 * httpOnly cookie for one year and re-renders the layout.
 */
export async function setLangAction(formData: FormData) {
  const value = formData.get("lang");
  if (!isLang(value)) return;

  const store = await cookies();
  store.set(LANG_COOKIE, value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: true,
  });

  revalidatePath("/", "layout");
}
