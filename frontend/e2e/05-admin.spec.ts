import { expect, test } from "@playwright/test";
import { ADMIN_STATE } from "./helpers";

// Reuses the session minted in global-setup: signing in through the form in
// every test trips the backend's sign-in rate limiter part-way through a run.
test.use({ storageState: ADMIN_STATE });

test.describe("administration", () => {
  // Every category the configuration navigation offers. A page that throws
  // renders an empty main, so this catches a setting whose input component
  // broke in the migration.
  const CATEGORIES = [
    "general",
    "email",
    "share",
    "smtp",
    "oauth",
    "ldap",
    "s3",
    "legal",
    "cache",
  ];

  for (const category of CATEGORIES) {
    test(`the ${category} configuration page renders its settings`, async ({
      page,
    }) => {
      await page.goto(`/admin/config/${category}`);

      // The configuration pages have their own layout - a back link and the
      // category navigation - rather than the application header.
      await expect(
        page.getByRole("navigation").getByText("Configuration"),
      ).toBeVisible();

      const main = page.getByRole("main");
      await expect(main.getByRole("heading").first()).toBeVisible();

      // At least one actual setting, not just the category heading. Counted
      // rather than checked for visibility: most categories lead with a
      // Mantine Switch, whose underlying checkbox is deliberately hidden
      // behind the rendered track.
      const controls = main.locator("input, select, textarea, button");
      expect(await controls.count()).toBeGreaterThan(0);
    });
  }

  test("the configuration navigation links every category", async ({ page }) => {
    await page.goto("/admin/config/general");

    for (const category of CATEGORIES) {
      await expect(
        page.locator(`a[href="/admin/config/${category}"]`),
      ).toHaveCount(1);
    }
  });

  test("the user administration page lists the administrator", async ({ page }) => {
    await page.goto("/admin/users");
    // `exact` matters: the row's edit and delete buttons name the user they
    // act on ("Edit user e2eadmin"), so a substring match also hits the
    // actions cell. The username cell is the one this test is about.
    await expect(
      page.getByRole("cell", { name: "e2eadmin", exact: true }),
    ).toBeVisible();
  });

  test("the share administration page loads", async ({ page }) => {
    await page.goto("/admin/shares");
    await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
  });

  test("the account page loads", async ({ page }) => {
    await page.goto("/account");
    await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
  });
});
