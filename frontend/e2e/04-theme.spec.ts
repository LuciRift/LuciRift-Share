import { expect, test } from "@playwright/test";
import { BRAND_RGB } from "./helpers";

/**
 * The colour scheme follows the system preference until the user overrides it,
 * so these drive `prefers-color-scheme` rather than clicking the switcher -
 * the switcher is covered separately.
 */
test.describe("colour scheme", () => {
  test("light mode renders the brand colour on filled controls", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    try {
      await page.goto("/auth/signIn");

      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(255, 255, 255)",
      );
      await expect(page.getByRole("button", { name: "Sign in" })).toHaveCSS(
        "background-color",
        BRAND_RGB,
      );
    } finally {
      await context.close();
    }
  });

  test("dark mode renders a dark surface", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    try {
      await page.goto("/auth/signIn");

      await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

      const background = await page
        .locator("body")
        .evaluate((el) => getComputedStyle(el).backgroundColor);

      // Whatever the exact dark surface is, it must not be the light one.
      expect(background).not.toBe("rgb(255, 255, 255)");

      const [r, g, b] = background.match(/\d+/g)!.map(Number);
      expect(r + g + b).toBeLessThan(200);
    } finally {
      await context.close();
    }
  });

  test("the brand palette is applied, not Mantine's default blue", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    try {
      await page.goto("/auth/signIn");

      const background = await page
        .getByRole("button", { name: "Sign in" })
        .evaluate((el) => getComputedStyle(el).backgroundColor);

      // Mantine's stock primary is #228BE6.
      expect(background).not.toBe("rgb(34, 139, 230)");
      expect(background).toBe(BRAND_RGB);
    } finally {
      await context.close();
    }
  });
});
