import { describe, expect, it } from "vitest";

import { telegramLink } from "@/lib/format";

describe("telegramLink", () => {
  it("turns an @handle into a t.me link", () => {
    expect(telegramLink("@xyzumar")).toEqual({
      href: "https://t.me/xyzumar",
      label: "@xyzumar",
    });
  });

  it("keeps a full t.me URL and derives the handle", () => {
    expect(telegramLink("https://t.me/newmall_demo")).toEqual({
      href: "https://t.me/newmall_demo",
      label: "@newmall_demo",
    });
  });

  it("handles a bare name and an empty value", () => {
    expect(telegramLink("shopname")).toEqual({
      href: "https://t.me/shopname",
      label: "@shopname",
    });
    expect(telegramLink("")).toEqual({ href: "", label: "" });
  });
});
