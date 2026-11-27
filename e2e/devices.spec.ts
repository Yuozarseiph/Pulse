import { test, expect } from "@playwright/test";

test.describe("مدیریت دستگاه‌ها", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/devices");
  });

  test("عنوان صفحه به درستی نمایش داده می‌شود", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("دستگاه‌ها");
  });

  test("کاربر می‌تواند دستگاه جدید بسازد", async ({ page }) => {
    const addButton = page.getByRole("button", { name: /دستگاه جدید/i });
    await expect(addButton).toBeVisible();
    await addButton.click();

    await expect(page.getByRole("dialog")).toBeVisible();

    await page.getByLabel("نام دستگاه").fill("دستگاه تست پلی‌رایت");
    await page.getByLabel("موقعیت").fill("اتاق تست");

    await page.getByRole("button", { name: "آفلاین" }).click();
    await page.getByRole("option", { name: "آنلاین" }).click();

    await page.getByRole("button", { name: "ذخیره", exact: true }).click();

    await expect(page.getByText("دستگاه ایجاد شد")).toBeVisible();
    await expect(
      page.locator("td").filter({ hasText: "دستگاه تست پلی‌رایت" }),
    ).toBeVisible();
  });
});

test.describe("داشبورد", () => {
  test("نشانگر زنده (Live) و کارت‌های KPI لود می‌شوند", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("داشبورد");
    await expect(page.getByText("live", { exact: true })).toBeVisible();
    await expect(page.getByText("دستگاه‌های فعال")).toBeVisible();
    await expect(page.getByText("نرخ پیام")).toBeVisible();
  });
});

// تست جدید هفته ۵
test.describe("جزئیات دستگاه", () => {
  test("کاربر می‌تواند روی نام دستگاه کلیک کند و وارد صفحه جزئیات شود", async ({
    page,
  }) => {
    await page.goto("/devices");

    // کلیک روی اولین لینک دستگاه در جدول
    const firstDeviceLink = page
      .locator("table tbody tr")
      .first()
      .getByRole("link")
      .first();
    const deviceName = await firstDeviceLink.textContent();

    await firstDeviceLink.click();

    // بررسی اینکه وارد صفحه جزئیات شدیم و نام دستگاه در تیتر وجود دارد
    await expect(page.locator("h2")).toContainText(deviceName || "");

    // بررسی وجود دکمه‌های توقف و بروزرسانی
    await expect(
      page.getByRole("button", { name: /توقف پایش/i }),
    ).toBeVisible();
  });
});
