import "server-only";

import { headers } from "next/headers";

/**
 * Public origin of the current request (http://localhost:3000 in dev, the
 * deployment URL in production). Used to build the invite redirect link:
 * Supabase checks it against the project's allowed Redirect URLs and falls
 * back to the Site URL when it is not listed.
 */
export async function requestOrigin(): Promise<string> {
  const list = await headers();
  const origin = list.get("origin");
  if (origin) return origin.replace(/\/+$/, "");
  const host = list.get("x-forwarded-host") ?? list.get("host");
  if (!host) return "";
  const proto = list.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}
