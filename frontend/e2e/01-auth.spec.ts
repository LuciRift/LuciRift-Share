import { expect, test } from "@playwright/test";
import { ADMIN, BRAND_RGB, signIn, signUp } from "./helpers";

// These exercise the sign-in and sign-up forms themselves, so they start
// from a clean slate rather than the shared session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("authentication", () => {
  test("the sign-in page renders in the brand colour", async ({ page }) => {
    await page.goto("/auth/signIn");

    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

    // A filled primary button is the clearest place the brand colour shows.
    // It must stay exactly #00318A: that is the whole point of the palette.
    const submit = page.getByRole("button", { name: "Sign in" });
    await expect(submit).toHaveCSS("background-color", BRAND_RGB);
  });

  test("a wrong password is rejected", async ({ page }) => {
    await page.goto("/auth/signIn");
    await page.getByPlaceholder("Your email or username").fill(ADMIN.username);
    await page.getByPlaceholder("Your password").fill("definitely-not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    // Still on the sign-in page rather than inside the app.
    await expect(page).toHaveURL(/\/auth\/signIn/);
    await expect(page.getByRole("link", { name: "Upload" })).toHaveCount(0);
  });

  test("the administrator can sign in and out", async ({ page }) => {
    await signIn(page);

    await expect(page.getByText(ADMIN.username)).toBeVisible();

    await page.getByText(ADMIN.username).click();
    await page.getByRole("menuitem", { name: /sign out/i }).click();

    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  });

  test("a second account can sign up", async ({ page }) => {
    const suffix = Date.now();
    await signUp(page, {
      username: `member${suffix}`,
      email: `member${suffix}@e2e.test`,
      password: "MemberPassw0rd!2026",
    });

    // A non-first account lands in the app rather than the admin intro.
    await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
  });
});
