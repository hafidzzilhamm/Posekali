import { describe, expect, it } from "vitest";
import { safeNext } from "@/features/auth/safe-next";
import { loginSchema, registerSchema } from "@/features/auth/schemas";
import { cameraProblem } from "@/features/camera/errors";
import { translator } from "@/i18n/translate";
import { MAX_FILE_MB, rejectReason } from "@/features/upload/files";

describe("safeNext", () => {
  it("allows paths on this site", () => {
    expect(safeNext("/settings?tab=1")).toBe("/settings?tab=1");
  });
  it.each(["https://evil.test", "//evil.test", "/\\evil.test", "/\t/evil.test", "javascript:alert(1)", "", undefined, ["/a"]])(
    "sends %j to the dashboard",
    (next) => expect(safeNext(next)).toBe("/dashboard"),
  );
});

describe("auth schemas", () => {
  it("normalises email and enforces password length", () => {
    expect(loginSchema.parse({ email: "  Me@Example.com ", password: "x" }).email).toBe("me@example.com");
    expect(registerSchema.safeParse({ name: "A", email: "a@b.co", password: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "A", email: "a@b.co", password: "é".repeat(40) }).success).toBe(false);
    expect(registerSchema.safeParse({ name: " ", email: "nope", password: "long enough" }).success).toBe(false);
  });
});

describe("uploads", () => {
  it("accepts photos and explains rejections", () => {
    expect(rejectReason({ name: "a.jpg", type: "image/jpeg", size: 10 }, translator("en"))).toBeNull();
    expect(rejectReason({ name: "a.svg", type: "image/svg+xml", size: 10 }, translator("en"))).toMatch(/a\.svg/);
    expect(rejectReason({ name: "a.png", type: "image/png", size: MAX_FILE_MB * 1024 * 1024 + 1 }, translator("en"))).toMatch(/larger/);
    expect(rejectReason({ name: "a.png", type: "image/png", size: 0 }, translator("en"))).toMatch(/empty/);
  });
});

describe("cameraProblem", () => {
  it.each([
    ["NotAllowedError", "denied"],
    ["NotFoundError", "missing"],
    ["NotReadableError", "busy"],
    ["SomethingElse", "unknown"],
  ])("maps %s to %s", (name, problem) => {
    expect(cameraProblem(Object.assign(new Error(), { name }))).toBe(problem);
  });
});
