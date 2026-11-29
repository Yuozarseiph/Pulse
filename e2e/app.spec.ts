import { test, expect } from "@playwright/test";

// این بخش قبل از اجرای هر تستی، یک بار لاگین می‌کند
test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("نام کاربری").fill("admin");
  await page.getByLabel("رمز عبور").fill("admin123");
  await page.getByRole("button", { name: "ورود" }).click();

  // منتظر می‌مانیم تا وارد داشبورد شویم
  await expect(page.locator("h1")).toContainText("داشبورد");
});

test.describe("داشبورد", () => {
  test("کارت‌های KPI و نشانگر Live لود می‌شوند", async ({ page }) => {
    await expect(page.getByText("live", { exact: true })).toBeVisible();
    await expect(page.getByText("دستگاه‌های فعال")).toBeVisible();
    await expect(page.getByText("نرخ پیام")).toBeVisible();
  });
});

test.describe("مدیریت دستگاه‌ها", () => {
  test("کاربر می‌تواند دستگاه جدید بسازد", async ({ page }) => {
    await page.goto("/devices");
    await page.getByRole("button", { name: /دستگاه جدید/i }).click();

    await page.getByLabel("نام دستگاه").fill("دستگاه تست");
    await page.getByLabel("موقعیت").fill("اتاق تست");

    await page.getByRole("button", { name: "آفلاین" }).click();
    await page.getByRole("option", { name: "آنلاین" }).click();

    await page.getByRole("button", { name: "ذخیره", exact: true }).click();
    await expect(page.getByText("دستگاه ایجاد شد")).toBeVisible();
  });
});
