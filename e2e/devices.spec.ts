import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("نام کاربری").fill("admin");
  await page.getByLabel("رمز عبور").fill("admin123");
  await page.getByRole("button", { name: "ورود" }).click();

  // منتظر می‌مانیم تا URL به داشبورد تغییر کند
  await page.waitForURL("/");

  // سپس بررسی می‌کنیم که h1 داشبورد نمایش داده شود
  await expect(page.locator("h1")).toContainText("داشبورد");
});

test.describe("مدیریت دستگاه‌ها", () => {
  test("عنوان صفحه به درستی نمایش داده می‌شود", async ({ page }) => {
    await page.goto("/devices");
    await expect(page.locator("h1")).toContainText("دستگاه‌ها");
  });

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

test.describe("داشبورد", () => {
  test("نشانگر زنده (Live) و کارت‌های KPI لود می‌شوند", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("live", { exact: true })).toBeVisible();
    await expect(page.getByText("دستگاه‌های فعال")).toBeVisible();
    await expect(page.getByText("نرخ پیام")).toBeVisible();
  });
});
