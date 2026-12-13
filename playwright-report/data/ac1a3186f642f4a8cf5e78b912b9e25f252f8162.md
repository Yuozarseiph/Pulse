# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> داشبورد >> کارت‌های KPI و نشانگر Live لود می‌شوند
- Location: e2e\app.spec.ts:15:3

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
  - text: "live آخرین دریافت: ۱۷:۴۷:۰۲"
  - button "به‌روزرسانی"
  - button "توقف"
  - text: دستگاه‌های متصل ۲۱ آفلاین ۰ هشدارهای باز ۲۲ پیام در دقیقه ۱۳
  - heading "دما و رطوبت ۲۴ ساعت گذشته (میانگین)" [level=2]
  - text: ۱ نقطه
  - list:
    - listitem:
      - img "دما (°C) legend icon"
      - text: دما (°C)
    - listitem:
      - img "رطوبت (%) legend icon"
      - text: رطوبت (%)
  - application: 17:46 0 7 14 21 28 0 15 30 45 60
  - heading "دستگاه‌ها" [level=2]
  - link "مشاهده همه":
    - /url: /devices
  - link "سنسور سردخانه سردخانه· ۳۰.۵° خطا":
    - /url: /devices/3
  - link "سنسور پشت‌بام پشت‌بام· ۴۳.۸° خطا":
    - /url: /devices/10
  - link "سنسور انبار C انبار غربی· ۴۲.۰° خطا":
    - /url: /devices/12
  - link "سنسور انبار A انبار مرکزی· ۳۳.۸° هشدار":
    - /url: /devices/1
  - link "سنسور اتاق سرور اتاق سرور· ۳۹.۰° هشدار":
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
  3  | // این بخش قبل از اجرای هر تستی، یک بار لاگین می‌کند
  4  | test.beforeEach(async ({ page }) => {
  5  |   await page.goto("/login");
  6  |   await page.getByLabel("نام کاربری").fill("admin");
  7  |   await page.getByLabel("رمز عبور").fill("admin123");
  8  |   await page.getByRole("button", { name: "ورود" }).click();
  9  | 
  10 |   // منتظر می‌مانیم تا وارد داشبورد شویم
  11 |   await expect(page.locator("h1")).toContainText("داشبورد");
  12 | });
  13 | 
  14 | test.describe("داشبورد", () => {
  15 |   test("کارت‌های KPI و نشانگر Live لود می‌شوند", async ({ page }) => {
  16 |     await expect(page.getByText("live", { exact: true })).toBeVisible();
> 17 |     await expect(page.getByText("دستگاه‌های فعال")).toBeVisible();
     |                                                     ^ Error: expect(locator).toBeVisible() failed
  18 |     await expect(page.getByText("نرخ پیام")).toBeVisible();
  19 |   });
  20 | });
  21 | 
  22 | test.describe("مدیریت دستگاه‌ها", () => {
  23 |   test("کاربر می‌تواند دستگاه جدید بسازد", async ({ page }) => {
  24 |     await page.goto("/devices");
  25 |     await page.getByRole("button", { name: /دستگاه جدید/i }).click();
  26 | 
  27 |     await page.getByLabel("نام دستگاه").fill("دستگاه تست");
  28 |     await page.getByLabel("موقعیت").fill("اتاق تست");
  29 | 
  30 |     await page.getByRole("button", { name: "آفلاین" }).click();
  31 |     await page.getByRole("option", { name: "آنلاین" }).click();
  32 | 
  33 |     await page.getByRole("button", { name: "ذخیره", exact: true }).click();
  34 |     await expect(page.getByText("دستگاه ایجاد شد")).toBeVisible();
  35 |   });
  36 | });
  37 | 
```