import { expect, Page } from "@playwright/test";

/**
 * The administrator the suite works as. Created by global-setup against the
 * API, because every screen worth testing is behind a session and driving the
 * sign-up form before each file would only test sign-up repeatedly.
 */
export const ADMIN_STATE = "e2e/.auth/admin.json";

export const ADMIN = {
  username: "e2eadmin",
  email: "admin@e2e.test",
  password: "E2ePassw0rd!2026",
};

/** The brand colour, as the browser reports a filled primary element. */
export const BRAND_RGB = "rgb(0, 49, 138)";

export async function signIn(page: Page, user = ADMIN) {
  await page.goto("/auth/signIn");
  await page.getByPlaceholder("Your email or username").fill(user.username);
  await page.getByPlaceholder("Your password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  // The app lands on /upload or /admin/intro depending on setup state; both
  // show the signed-in header.
  await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
}

export async function signUp(
  page: Page,
  user: { username: string; email: string; password: string },
) {
  await page.goto("/auth/signUp");
  await page.getByPlaceholder("Your username").fill(user.username);
  await page.getByPlaceholder("Your email").fill(user.email);
  await page.getByPlaceholder("Your password").fill(user.password);
  await page.getByRole("button", { name: "Let's get started" }).click();
}

/**
 * Creates a share through the UI and returns its id.
 *
 * `security` is applied through the "Security options" accordion, which is
 * collapsed by default.
 */
export async function createShare(
  page: Page,
  options: {
    files: { name: string; mimeType: string; buffer: Buffer }[];
    shareId: string;
    password?: string;
    maxViews?: number;
  },
) {
  await page.goto("/upload");

  await page.locator("input[type=\"file\"]").setInputFiles(options.files);

  // The file list replaces the dropzone copy once something is staged.
  for (const file of options.files) {
    await expect(page.getByText(file.name, { exact: false }).first()).toBeVisible();
  }

  await page.getByRole("button", { name: "Share", exact: true }).click();

  const modal = page.getByRole("dialog");
  await expect(modal.getByText("Create Share")).toBeVisible();

  const link = modal.getByLabel("Link");
  await link.fill(options.shareId);

  if (options.password !== undefined || options.maxViews !== undefined) {
    await modal.getByRole("button", { name: "Security options" }).click();
    if (options.password !== undefined) {
      await modal.getByPlaceholder("No password").fill(options.password);
    }
    if (options.maxViews !== undefined) {
      await modal.getByPlaceholder("No limit").fill(String(options.maxViews));
    }
  }

  await modal.getByRole("button", { name: "Share", exact: true }).click();

  await expect(page.getByText("Share ready")).toBeVisible({ timeout: 30_000 });

  return options.shareId;
}

export function textFile(name: string, contents: string) {
  return { name, mimeType: "text/plain", buffer: Buffer.from(contents) };
}

