import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/collections/women",
  "/collections/girls",
  "/collections/kids",
  "/bridal",
  "/services",
  "/gallery",
  "/contact",
];

const PROTECTED_ADMIN_ROUTES = [
  "/admin/dashboard",
  "/admin/customers",
  "/admin/customers/new",
  "/admin/search",
  "/admin/orders",
  "/admin/measurements",
  "/admin/payments",
  "/admin/refunds",
  "/admin/history",
  "/admin/backups",
  "/admin/settings",
];

test.describe("Mithila Designers Public & Security QA", () => {
  test("all public routes render cleanly without authentication", async ({ page }) => {
    for (const route of PUBLIC_ROUTES) {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
    }
  });

  test("home and bridal pages display the exact 50% pre-pleating offer", async ({ page }) => {
    const offerText =
      "Get 50% OFF on Saree Pre-Pleating when you book Bridal Blouse Stitching.";

    await page.goto("/");
    await expect(page.getByText(offerText)).toBeVisible();

    await page.goto("/bridal");
    await expect(page.getByText(offerText).first()).toBeVisible();
  });

  test("women's collection renders all categories and working filter chips", async ({ page }) => {
    await page.goto("/collections/women");
    await expect(page.getByRole("heading", { name: "Women's Collection" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Traditional Silk Blouse" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Embroidery-Work Blouse" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Anarkali Churidar" })).toBeVisible();

    await page.getByRole("tab", { name: "Kurtis" }).click();
    await expect(page.getByRole("heading", { name: "Straight-Cut Kurti" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Traditional Silk Blouse" })).toHaveCount(0);
  });

  test("gallery filters and keyboard-accessible lightbox work", async ({ page }) => {
    await page.goto("/gallery");
    await expect(page.getByRole("heading", { name: "Design Gallery" })).toBeVisible();

    await page.getByRole("tab", { name: "Bridal" }).click();
    const firstPreviewBtn = page.getByRole("button", { name: /in lightbox/i }).first();
    await firstPreviewBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("contact enquiry form validates required inputs", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: /send enquiry/i }).click();
    await expect(page.getByText(/please enter your full name/i)).toBeVisible();
  });

  test("no horizontal overflow on mobile viewport and mobile menu opens", async ({ page, isMobile }) => {
    await page.goto("/");
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    if (isMobile) {
      await page.getByRole("button", { name: /open navigation menu/i }).click();
      const drawer = page.getByRole("dialog", { name: /mobile navigation/i });
      await expect(drawer).toBeVisible();
      await drawer.getByRole("button", { name: /close navigation menu/i }).click();
      await expect(drawer).toHaveCount(0);
    }
  });

  test("all protected admin routes redirect unauthenticated visitors to /admin/login", async ({ page }) => {
    for (const route of PROTECTED_ADMIN_ROUTES) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/admin\/login/);
    }
  });

  test("direct admin API calls are denied when unauthenticated", async ({ request }) => {
    const endpoints = [
      "/api/admin/customers",
      "/api/admin/orders",
      "/api/admin/search?q=test",
      "/api/admin/payments",
      "/api/admin/backups/export?type=full_json",
      "/api/admin/settings",
    ];

    for (const url of endpoints) {
      const res = await request.get(url);
      expect([401, 403, 503]).toContain(res.status());
    }
  });

  test("admin login has password toggle and no public signup option", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByRole("heading", { name: "Owner Dashboard Sign In" })).toBeVisible();
    await expect(page.getByText(/sign up|create account|register/i)).toHaveCount(0);

    const passwordInput = page.locator("#owner-password");
    await expect(passwordInput).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(passwordInput).toHaveAttribute("type", "text");
  });
});
