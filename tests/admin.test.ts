import { describe, expect, it } from "vitest";

import { productFieldChanges, storeFieldChanges } from "@/lib/admin/diff";
import {
  conflictingStoreIds,
  invitationHistory,
  sortUsersByRole,
} from "@/lib/admin/users";
import {
  categorySchema,
  inviteErrorCode,
  moderationRejectSchema,
  polygonOk,
  promoSchema,
  requestIdSchema,
  storeSchema,
  toLocalInput,
  userInviteSchema,
  userRoleSchema,
  userStoresSchema,
  zoneSchema,
} from "@/lib/admin/validation";

const store = {
  slug: "Test-Dokon",
  name_uz: "Test Do'kon",
  name_ru: "Тест Дўкон",
  category_id: "2",
  floor_id: "1",
  zone_id: "",
  description_uz: "Tavsif",
  description_ru: "",
  phone: "",
  telegram_url: "",
  hours: "10:00-22:00",
  is_active: "on",
};

describe("storeSchema", () => {
  it("accepts a valid store and normalises slug, numbers and checkbox", () => {
    const parsed = storeSchema.safeParse(store);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.slug).toBe("test-dokon");
      expect(parsed.data.category_id).toBe(2);
      expect(parsed.data.zone_id).toBeNull();
      expect(parsed.data.is_active).toBe(true);
    }
  });

  it("treats a missing checkbox as inactive", () => {
    const withoutActive: Record<string, string> = { ...store };
    delete withoutActive.is_active;
    const parsed = storeSchema.safeParse(withoutActive);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.is_active).toBe(false);
  });

  it("rejects a bad slug or a missing category", () => {
    expect(storeSchema.safeParse({ ...store, slug: "Bad Slug!" }).success).toBe(
      false,
    );
    expect(
      storeSchema.safeParse({ ...store, category_id: "" }).success,
    ).toBe(false);
  });
});

describe("categorySchema, zoneSchema, polygonOk", () => {
  it("validates a category", () => {
    const ok = categorySchema.safeParse({
      slug: "yangi-kategoriya",
      name_uz: "Yangi",
      name_ru: "Новая",
      sort_order: "10",
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.sort_order).toBe(10);
  });

  it("checks polygon points", () => {
    expect(polygonOk("40,40 210,40 210,170 40,170")).toBe(true);
    expect(polygonOk("40,40 210,40")).toBe(false);
    expect(polygonOk("hello world, again")).toBe(false);
    expect(
      zoneSchema.safeParse({ label: "Do'kon A", polygon: "0,0 10,0 10,10" })
        .success,
    ).toBe(true);
    expect(zoneSchema.safeParse({ label: "", polygon: "bad" }).success).toBe(
      false,
    );
  });
});

describe("promoSchema", () => {
  const base = {
    store_id: "3",
    title_uz: "Chegirma",
    title_ru: "Скидка",
    description_uz: "",
    description_ru: "",
    starts_at: "2026-12-22T09:00",
    ends_at: "2026-12-29T09:00",
    is_active: "on",
  };

  it("converts datetime-local values to ISO strings", () => {
    const parsed = promoSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.starts_at).toBe(
        new Date("2026-12-22T09:00").toISOString(),
      );
    }
  });

  it("requires ends_at >= starts_at", () => {
    expect(
      promoSchema.safeParse({ ...base, ends_at: "2026-12-01T09:00" }).success,
    ).toBe(false);
  });
});

describe("toLocalInput", () => {
  it("formats a local date as YYYY-MM-DDTHH:mm", () => {
    expect(toLocalInput(new Date(2026, 0, 5, 9, 7).toISOString())).toBe(
      "2026-01-05T09:07",
    );
  });
});

describe("storeFieldChanges (moderation diff)", () => {
  const current = {
    name_uz: "Nur Moda",
    name_ru: "Нур Мода",
    description_uz: "Eski tavsif",
    description_ru: "Старое описание",
    phone: "+998 71 200 00 01",
    telegram_url: "https://t.me/newmall_demo",
    hours: "10:00-22:00",
  };

  it("lists only the fields that actually changed, before → after", () => {
    const changes = storeFieldChanges(
      {
        ...current,
        hours: "07:00-22:00",
        telegram_url: "https://t.me/xyzumar",
      },
      current,
    );
    expect(changes).toEqual([
      {
        key: "telegram_url",
        before: "https://t.me/newmall_demo",
        after: "https://t.me/xyzumar",
      },
      { key: "hours", before: "10:00-22:00", after: "07:00-22:00" },
    ]);
  });

  it("returns nothing when the proposal equals the current store", () => {
    expect(storeFieldChanges({ ...current }, current)).toEqual([]);
  });

  it("flags a field cleared to an empty value", () => {
    const changes = storeFieldChanges({ ...current, phone: "" }, current);
    expect(changes).toEqual([
      { key: "phone", before: "+998 71 200 00 01", after: "" },
    ]);
  });
});

describe("productFieldChanges (moderation diff)", () => {
  const current = {
    name_uz: "Yubka",
    name_ru: "Юбка",
    price: 380000,
    is_available: true,
  };

  it("lists only the changed product fields", () => {
    const changes = productFieldChanges(
      { ...current, name_ru: "Юбка новая", price: "420000", is_available: false },
      current,
    );
    expect(changes).toEqual([
      { key: "name_ru", before: "Юбка", after: "Юбка новая" },
      { key: "price", before: "380000", after: "420000" },
      { key: "is_available", before: "true", after: "false" },
    ]);
  });

  it("returns nothing when nothing changed", () => {
    expect(productFieldChanges({ ...current }, current)).toEqual([]);
  });
});

describe("moderation schemas", () => {
  it("requires a non-empty reason when rejecting", () => {
    expect(
      moderationRejectSchema.safeParse({ request_id: "5", review_note: "  " })
        .success,
    ).toBe(false);
    const ok = moderationRejectSchema.safeParse({
      request_id: "5",
      review_note: " Narx noto'g'ri ",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.request_id).toBe(5);
      expect(ok.data.review_note).toBe("Narx noto'g'ri");
    }
  });

  it("accepts only positive integer request ids", () => {
    expect(requestIdSchema.safeParse({ request_id: "12" }).success).toBe(true);
    expect(requestIdSchema.safeParse({ request_id: "0" }).success).toBe(false);
    expect(requestIdSchema.safeParse({ request_id: "abc" }).success).toBe(
      false,
    );
  });
});

describe("user management schemas", () => {
  const id = "2f1f0d5e-3c3a-4a7e-9d5b-1a2b3c4d5e6f";

  it("accepts a known role and rejects an unknown one", () => {
    expect(userRoleSchema.safeParse({ user_id: id, role: "tenant" }).success).toBe(
      true,
    );
    expect(
      userRoleSchema.safeParse({ user_id: id, role: "owner" }).success,
    ).toBe(false);
    expect(
      userRoleSchema.safeParse({ user_id: "not-a-uuid", role: "tenant" }).success,
    ).toBe(false);
  });

  it("coerces store ids and rejects bad ones", () => {
    const parsed = userStoresSchema.safeParse({
      user_id: id,
      store_ids: ["1", "5", 9],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.store_ids).toEqual([1, 5, 9]);
    expect(
      userStoresSchema.safeParse({ user_id: id, store_ids: ["abc"] }).success,
    ).toBe(false);
  });
});

describe("userInviteSchema (email invitations)", () => {
  it("normalises the email and trims the full name", () => {
    const parsed = userInviteSchema.safeParse({
      email: "  Yangi.Ijarachi@NewMall.uz ",
      full_name: "  Yangi Ijarachi  ",
      role: "tenant",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("yangi.ijarachi@newmall.uz");
      expect(parsed.data.full_name).toBe("Yangi Ijarachi");
      expect(parsed.data.role).toBe("tenant");
    }
  });

  it("rejects a bad email, a short name or an unknown role", () => {
    expect(
      userInviteSchema.safeParse({
        email: "not-an-email",
        full_name: "Ali",
        role: "tenant",
      }).success,
    ).toBe(false);
    expect(
      userInviteSchema.safeParse({
        email: "a@b.uz",
        full_name: " A ",
        role: "tenant",
      }).success,
    ).toBe(false);
    expect(
      userInviteSchema.safeParse({
        email: "a@b.uz",
        full_name: "Ali",
        role: "owner",
      }).success,
    ).toBe(false);
  });
});

describe("user list order, invitation history and store conflicts", () => {
  const base = {
    id: "x",
    email: "",
    fullName: "",
    role: "tenant",
    invitedAt: "",
    accepted: false,
  };

  it("always orders superadmin → content_manager → tenant", () => {
    const users = [
      { ...base, id: "t2", email: "umar@x.uz", fullName: "umar" },
      {
        ...base,
        id: "c1",
        email: "content@newmall.uz",
        fullName: "Dilnoza Rahimova",
        role: "content_manager",
      },
      {
        ...base,
        id: "s1",
        email: "superadmin@newmall.uz",
        fullName: "Aziz Karimov",
        role: "superadmin",
      },
      {
        ...base,
        id: "t1",
        email: "tenant2@newmall.uz",
        fullName: "Sardor Aliyev",
      },
    ];
    expect(sortUsersByRole(users).map((user) => user.id)).toEqual([
      "s1",
      "c1",
      "t1",
      "t2",
    ]);
  });

  it("lists invitations newest first with pending and accepted state", () => {
    const users = [
      {
        ...base,
        id: "a",
        invitedAt: "2026-12-22T10:00:00Z",
        accepted: true,
      },
      { ...base, id: "b", invitedAt: "" },
      {
        ...base,
        id: "c",
        invitedAt: "2026-12-23T02:28:07Z",
        accepted: false,
      },
    ];
    const history = invitationHistory(users);
    expect(history.map((user) => user.id)).toEqual(["c", "a"]);
    expect(history[0].accepted).toBe(false);
    expect(history[1].accepted).toBe(true);
  });

  it("flags stores already linked to another tenant, never the user's own", () => {
    const links = [
      { store_id: 7, user_id: "tenant2" },
      { store_id: 1, user_id: "tenant1" },
      { store_id: 11, user_id: "tenant1" },
    ];
    expect(conflictingStoreIds([1, 11, 22], links, "tenant2")).toEqual([1, 11]);
    expect(conflictingStoreIds([7], links, "tenant2")).toEqual([]);
    expect(conflictingStoreIds([22], links, "tenant2")).toEqual([]);
  });
});

describe("inviteErrorCode", () => {
  it("maps an already-registered email to exists", () => {
    expect(
      inviteErrorCode(
        "email_exists",
        "A user with this email address has already been registered",
      ),
    ).toBe("exists");
    expect(inviteErrorCode("user_already_exists", "User already exists")).toBe(
      "exists",
    );
  });

  it("maps an invalid address to bad_email and anything else to invite", () => {
    expect(
      inviteErrorCode("email_address_invalid", 'Email address "x" is invalid'),
    ).toBe("bad_email");
    expect(inviteErrorCode(undefined, "Error sending invite email")).toBe(
      "invite",
    );
  });

  it("maps the built-in email rate limit to rate_limit", () => {
    expect(
      inviteErrorCode("over_email_send_rate_limit", "email rate limit exceeded"),
    ).toBe("rate_limit");
    expect(inviteErrorCode(undefined, "Email rate limit exceeded")).toBe(
      "rate_limit",
    );
  });
});
