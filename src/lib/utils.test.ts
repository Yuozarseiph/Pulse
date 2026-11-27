import { describe, it, expect } from "vitest";
import { faNum } from "./utils";

describe("faNum (تبدیل اعداد به فارسی)", () => {
  it("اعداد صحیح را به فارسی تبدیل می‌کند", () => {
    expect(faNum(123)).toBe("۱۲۳");
    expect(faNum("2023")).toBe("۲۰۲۳");
  });

  it("اعداد اعشاری را به فارسی تبدیل می‌کند", () => {
    expect(faNum(24.5)).toBe("۲۴.۵");
  });
});
