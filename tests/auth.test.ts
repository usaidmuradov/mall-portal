import { describe, expect, it } from "vitest";

import {
  canAccessCabinet,
  homePathForRole,
  isAdminRole,
  isRole,
  isSuperadminRole,
  loginSchema,
} from "@/lib/auth";
import { parseInviteFragment } from "@/lib/auth/invite";

describe("auth roles", () => {
  it("maps roles to their home pages", () => {
    expect(homePathForRole("superadmin")).toBe("/admin");
    expect(homePathForRole("content_manager")).toBe("/admin");
    expect(homePathForRole("tenant")).toBe("/kabinet");
  });

  it("treats only superadmin and content_manager as admins", () => {
    expect(isAdminRole("superadmin")).toBe(true);
    expect(isAdminRole("content_manager")).toBe(true);
    expect(isAdminRole("tenant")).toBe(false);
  });

  it("gives the cabinet only to tenants", () => {
    expect(canAccessCabinet("tenant")).toBe(true);
    expect(canAccessCabinet("superadmin")).toBe(false);
    expect(canAccessCabinet("content_manager")).toBe(false);
  });

  it("gives user management only to superadmin", () => {
    expect(isSuperadminRole("superadmin")).toBe(true);
    expect(isSuperadminRole("content_manager")).toBe(false);
    expect(isSuperadminRole("tenant")).toBe(false);
  });

  it("rejects unknown role strings", () => {
    expect(isRole("owner")).toBe(false);
    expect(isRole("")).toBe(false);
    expect(isRole("superadmin")).toBe(true);
  });
});

describe("loginSchema", () => {
  it("normalises a valid email and keeps the password", () => {
    const parsed = loginSchema.safeParse({
      email: "  SuperAdmin@NewMall.uz ",
      password: "secret123",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("superadmin@newmall.uz");
      expect(parsed.data.password).toBe("secret123");
    }
  });

  it("rejects an invalid email", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "secret123" })
        .success,
    ).toBe(false);
  });

  it("rejects a short password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.uz", password: "123" }).success,
    ).toBe(false);
  });
});

describe("parseInviteFragment (/parol invite link)", () => {
  it("reads the access and refresh tokens from the URL fragment", () => {
    const parsed = parseInviteFragment(
      "#access_token=abc.def.ghi&expires_in=3600&refresh_token=r-123&token_type=bearer&type=invite",
    );
    expect(parsed.accessToken).toBe("abc.def.ghi");
    expect(parsed.refreshToken).toBe("r-123");
    expect(parsed.error).toBe("");
  });

  it("accepts a fragment without the leading # and reports errors", () => {
    const noHash = parseInviteFragment("access_token=abc&refresh_token=r");
    expect(noHash.accessToken).toBe("abc");
    const failed = parseInviteFragment(
      "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired",
    );
    expect(failed.accessToken).toBe("");
    expect(failed.error).toBe("Email link is invalid or has expired");
  });

  it("returns empty fields for an empty fragment", () => {
    expect(parseInviteFragment("")).toEqual({
      accessToken: "",
      refreshToken: "",
      error: "",
    });
  });
});
