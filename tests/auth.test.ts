import { describe, expect, it } from "vitest";

import {
  canAccessCabinet,
  homePathForRole,
  isAdminRole,
  isRole,
  isSuperadminRole,
  loginSchema,
} from "@/lib/auth";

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
