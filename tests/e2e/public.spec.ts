import { expect, test } from "@playwright/test";

test.describe("public and auth surfaces", () => {
  test("public homepage presents StudyBuddy as an avatar-first product", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator("nav").getByRole("link", { name: /Study\s*Buddy/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Studia con qualcuno/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Crea il tuo StudyBuddy/i })).toBeVisible();
    await expect(page.locator('[data-testid="animated-avatar-stage"]:visible').first()).toBeVisible();
  });

  test("login page renders the study room auth experience", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { name: /Il tuo compagno ti sta aspettando/i })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: /Entra nella stanza/i })).toBeVisible();
    await expect(page.locator('[data-testid="animated-avatar-stage"]:visible').first()).toBeVisible();
  });

  test("protected dashboard redirects anonymous users to login", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });

    await page.waitForURL(/\/login/, { timeout: 90_000 });
    await expect(page.getByRole("button", { name: /Entra nella stanza/i })).toBeVisible();
  });
});
