import { expect, test } from "@playwright/test";
import { createShare, textFile, ADMIN_STATE } from "./helpers";

// Reuses the session minted in global-setup: signing in through the form in
// every test trips the backend's sign-in rate limiter part-way through a run.
test.use({ storageState: ADMIN_STATE });

test.describe("share security", () => {

  test("a password-protected share demands the password", async ({
    page,
    baseURL,
  }) => {
    const shareId = `e2e-pw-${Date.now()}`;
    const password = "share-secret-2026";

    await createShare(page, {
      shareId,
      files: [textFile("secret.txt", "classified")],
      password,
    });

    // A fresh context, so none of the creator's cookies carry over.
    const visitor = await page.context().browser()!.newContext();
    const visitorPage = await visitor.newPage();
    try {
      await visitorPage.goto(`${baseURL}/s/${shareId}`);

      await expect(visitorPage.getByText("Password required")).toBeVisible();

      // Wrong password: the share stays shut.
      await visitorPage.getByPlaceholder("Password").fill("wrong-password");
      await visitorPage.getByRole("button", { name: "Submit" }).click();
      await expect(visitorPage.getByText("secret.txt")).toHaveCount(0);
      await expect(visitorPage.getByText("Password required").first()).toBeVisible();

      // Right password: the files appear.
      await visitorPage.getByPlaceholder("Password").last().fill(password);
      await visitorPage.getByRole("button", { name: "Submit" }).last().click();
      await expect(visitorPage.getByText("secret.txt")).toBeVisible();
    } finally {
      await visitor.close();
    }
  });

  test("a share stops serving once its view limit is used up", async ({
    page,
    baseURL,
  }) => {
    const shareId = `e2e-views-${Date.now()}`;

    await createShare(page, {
      shareId,
      files: [textFile("limited.txt", "once")],
      maxViews: 1,
    });

    const first = await page.context().browser()!.newContext();
    const firstPage = await first.newPage();
    await firstPage.goto(`${baseURL}/s/${shareId}`);
    await expect(firstPage.getByText("limited.txt")).toBeVisible();
    await first.close();

    const second = await page.context().browser()!.newContext();
    const secondPage = await second.newPage();
    await secondPage.goto(`${baseURL}/s/${shareId}`);
    // Spent: the second visitor gets nothing.
    await expect(secondPage.getByText("limited.txt")).toHaveCount(0);
    await second.close();
  });
});
