# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: devices.spec.ts >> داشبورد >> نشانگر زنده (Live) و کارت‌های KPI لود می‌شوند
- Location: e2e\devices.spec.ts:38:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('دستگاه‌های فعال')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('دستگاه‌های فعال') with timeout 5000ms
  - waiting for getByText('دستگاه‌های فعال')

```

```yaml
- complementary:
  - text: Pulse
  - navigation:
    - link "داشبورد":
      - /url: /
    - link "دستگاه‌ها":
      - /url: /devices
    - link "هشدارها":
      - /url: /alerts
    - link "قوانین هشدار":
      - /url: /rules
    - link "گزارش‌ها":
      - /url: /reports
    - link "تنظیمات":
      - /url: /settings
- banner:
  - heading "داشبورد" [level=1]
  - text: آنلاین
  - button "admin"
- main:
  - heading "داشبورد زنده" [level=2]
  - text: "live آخرین دریافت: ۱۷:۴۷:۱۸"
  - button "به‌روزرسانی"
  - button "توقف"
  - text: دستگاه‌های متصل ۲۳ آفلاین ۰ هشدارهای باز ۲۲ پیام در دقیقه ۲۶
  - heading "دما و رطوبت ۲۴ ساعت گذشته (میانگین)" [level=2]
  - text: ۲ نقطه
  - list:
    - listitem:
      - img "دما (°C) legend icon"
      - text: دما (°C)
    - listitem:
      - img "رطوبت (%) legend icon"
      - text: رطوبت (%)
  - application: 17:46 17:47 0 7 14 21 28 0 15 30 45 60
  - heading "دستگاه‌ها" [level=2]
  - link "مشاهده همه":
    - /url: /devices
  - link "سنسور سردخانه سردخانه· ۳۱.۴° خطا":
    - /url: /devices/3
  - link "سنسور پشت‌بام پشت‌بام· ۴۴.۰° خطا":
    - /url: /devices/10
  - link "سنسور انبار C انبار غربی· ۴۲.۲° خطا":
    - /url: /devices/12
  - link "سنسور انبار A انبار مرکزی· ۳۴.۰° هشدار":
    - /url: /devices/1
  - link "سنسور اتاق سرور اتاق سرور· ۳۹.۱° هشدار":
    - /url: /devices/4
  - heading "هشدارهای اخیر" [level=2]
  - link "مشاهده همه":
    - /url: /alerts
  - text: "هشدار دما از حد مجاز (29°C) گذشت. مقدار فعلی: 42.35°C سنسور انبار C — ۱۷:۴۶:۲۴ هشدار رطوبت از حد مجاز (70%) گذشت. مقدار فعلی: 73.9% سنسور گلخانه ۱ — ۱۷:۴۶:۲۴ هشدار دما از حد مجاز (30°C) گذشت. مقدار فعلی: 38.67°C سنسور اتاق سرور — ۱۷:۴۶:۲۴ هشدار دما از حد مجاز (29°C) گذشت. مقدار فعلی: 42.47°C سنسور انبار C — ۱۰:۳۲:۱۰ هشدار رطوبت از حد مجاز (70%) گذشت. مقدار فعلی: 73.76% سنسور گلخانه ۱ — ۱۰:۳۲:۱۰"
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | test.beforeEach(async ({ page }) => {
  4  |   await page.goto("/login");
  5  |   await page.getByLabel("نام کاربری").fill("admin");
  6  |   await page.getByLabel("رمز عبور").fill("admin123");
  7  |   await page.getByRole("button", { name: "ورود" }).click();
  8  | 
  9  |   // منتظر می‌مانیم تا URL به داشبورد تغییر کند
  10 |   await page.waitForURL("/");
  11 | 
  12 |   // سپس بررسی می‌کنیم که h1 داشبورد نمایش داده شود
  13 |   await expect(page.locator("h1")).toContainText("داشبورد");
  14 | });
  15 | 
  16 | test.describe("مدیریت دستگاه‌ها", () => {
  17 |   test("عنوان صفحه به درستی نمایش داده می‌شود", async ({ page }) => {
  18 |     await page.goto("/devices");
  19 |     await expect(page.locator("h1")).toContainText("دستگاه‌ها");
  20 |   });
  21 | 
  22 |   test("کاربر می‌تواند دستگاه جدید بسازد", async ({ page }) => {
  23 |     await page.goto("/devices");
  24 |     await page.getByRole("button", { name: /دستگاه جدید/i }).click();
  25 | 
  26 |     await page.getByLabel("نام دستگاه").fill("دستگاه تست");
  27 |     await page.getByLabel("موقعیت").fill("اتاق تست");
  28 | 
  29 |     await page.getByRole("button", { name: "آفلاین" }).click();
  30 |     await page.getByRole("option", { name: "آنلاین" }).click();
  31 | 
  32 |     await page.getByRole("button", { name: "ذخیره", exact: true }).click();
  33 |     await expect(page.getByText("دستگاه ایجاد شد")).toBeVisible();
  34 |   });
  35 | });
  36 | 
  37 | test.describe("داشبورد", () => {
  38 |   test("نشانگر زنده (Live) و کارت‌های KPI لود می‌شوند", async ({ page }) => {
  39 |     await page.goto("/");
  40 |     await expect(page.getByText("live", { exact: true })).toBeVisible();
> 41 |     await expect(page.getByText("دستگاه‌های فعال")).toBeVisible();
     |                                                     ^ Error: expect(locator).toBeVisible() failed
  42 |     await expect(page.getByText("نرخ پیام")).toBeVisible();
  43 |   });
  44 | });
  45 | 
```