import { expect, test } from "@playwright/test";
import { createShare, textFile, ADMIN_STATE } from "./helpers";

// Reuses the session minted in global-setup: signing in through the form in
// every test trips the backend's sign-in rate limiter part-way through a run.
test.use({ storageState: ADMIN_STATE });

test.describe("shares", () => {

  test("a share can be created, visited and downloaded", async ({ page }) => {
    const shareId = `e2e-basic-${Date.now()}`;
    const contents = "the quick brown fox";

    await createShare(page, {
      shareId,
      files: [textFile("hello.txt", contents)],
    });

    // Visit it the way a recipient would.
    await page.goto(`/s/${shareId}`);
    await expect(page.getByText("hello.txt")).toBeVisible();

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download hello.txt" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("hello.txt");
  });

  test("a share with several files offers a zip", async ({ page }) => {
    const shareId = `e2e-zip-${Date.now()}`;

    await createShare(page, {
      shareId,
      files: [textFile("one.txt", "first"), textFile("two.txt", "second")],
    });

    await page.goto(`/s/${shareId}`);
    await expect(page.getByText("one.txt")).toBeVisible();
    await expect(page.getByText("two.txt")).toBeVisible();

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download all" }).click();
    const zip = await download;
    expect(zip.suggestedFilename()).toContain(".zip");
  });

  test("a created share is listed on the shares page", async ({ page }) => {
    const shareId = `e2e-listed-${Date.now()}`;

    await createShare(page, { shareId, files: [textFile("listed.txt", "x")] });

    await page.goto("/account/shares");
    await expect(page.getByText(shareId)).toBeVisible();
  });

  test("an unknown share reports that it was not found", async ({ page }) => {
    await page.goto("/s/definitely-not-a-real-share");
    await expect(page.getByText("Share not found")).toBeVisible();
  });
});
