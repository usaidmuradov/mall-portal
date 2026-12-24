import type { Dictionary } from "@/lib/i18n";

/** Map `?xato=<code>` from the admin actions to a localized message. */
export function adminErrorText(t: Dictionary, code: string | undefined): string {
  switch (code) {
    case "input":
      return t.admin.errInput;
    case "slug_taken":
      return t.admin.errSlugTaken;
    case "zone_taken":
      return t.admin.errZoneTaken;
    case "zone_floor":
      return t.admin.errZoneFloor;
    case "self":
      return t.admin.errSelf;
    case "store_taken":
      return t.admin.errStoreTaken;
    case "in_use":
      return t.admin.errInUse;
    case "delete":
      return t.admin.errDelete;
    case "exists":
      return t.admin.errUserExists;
    case "bad_email":
      return t.admin.errInviteEmail;
    case "rate_limit":
      return t.admin.errInviteRate;
    case "invite":
      return t.admin.errInvite;
    case "photo":
      return t.admin.errPhoto;
    default:
      return t.admin.errSave;
  }
}
