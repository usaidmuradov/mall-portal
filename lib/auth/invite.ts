/**
 * Invite-link fragment parsing (/parol, Stage 4 review fix 2026-12-23).
 *
 * Supabase's `/auth/v1/verify` redirects an invite link to the app with the
 * session tokens in the URL fragment (`#access_token=…&refresh_token=…` — the
 * implicit flow). The @supabase/ssr browser client is PKCE-only and ignores
 * those tokens, so /parol reads them itself with this pure helper (tested).
 */
export type InviteFragment = {
  accessToken: string;
  refreshToken: string;
  /** `error_description` / `error` when the link was rejected or expired. */
  error: string;
};

export function parseInviteFragment(hash: string): InviteFragment {
  const params = new URLSearchParams(
    hash.startsWith("#") ? hash.slice(1) : hash,
  );
  return {
    accessToken: params.get("access_token") ?? "",
    refreshToken: params.get("refresh_token") ?? "",
    error: params.get("error_description") ?? params.get("error") ?? "",
  };
}
