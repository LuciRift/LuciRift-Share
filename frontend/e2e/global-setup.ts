import { request, FullConfig } from "@playwright/test";
import { existsSync } from "fs";
import { ADMIN, ADMIN_STATE } from "./helpers";

/**
 * Provisions the administrator and leaves one signed-in session on disk for
 * the whole suite.
 *
 * Signing in through the form in every test would be more faithful, but it
 * trips the backend's own rate limiter - sign-in allows 20 attempts per five
 * minutes and a full run makes more than that. So the session is minted once
 * here and reused, and a saved session that still works is reused across runs
 * rather than spending another attempt on it. `01-auth.spec.ts` still drives
 * the real sign-in form; it just does so a handful of times instead of once
 * per test.
 */
export default async function globalSetup(config: FullConfig) {
  const baseURL =
    config.projects[0]?.use?.baseURL ??
    process.env.E2E_BASE_URL ??
    "http://localhost:3000";

  if (await reuseExistingSession(baseURL)) {
    console.log("[global-setup] reusing the saved admin session");
    return;
  }

  const context = await request.newContext({ baseURL });
  try {
    // The first account on a fresh instance becomes the administrator. Against
    // a database that already holds it this fails, and we sign in instead.
    const signUp = await context.post("/api/auth/signUp", {
      data: ADMIN,
      failOnStatusCode: false,
    });

    if (!signUp.ok()) {
      const signIn = await context.post("/api/auth/signIn", {
        data: { username: ADMIN.username, password: ADMIN.password },
        failOnStatusCode: false,
      });

      if (signIn.status() === 429) {
        throw new Error(
          "the backend is rate limiting sign-in (20 attempts per 5 minutes). " +
            "Wait for the window to pass, or restart the backend with a fresh " +
            "database: rm backend/data/e2e.db*",
        );
      }

      if (!signIn.ok()) {
        throw new Error(
          `could not establish an admin session: signUp ${signUp.status()}, signIn ${signIn.status()}`,
        );
      }
    }

    await context.storageState({ path: ADMIN_STATE });
  } finally {
    await context.dispose();
  }
}

async function reuseExistingSession(baseURL: string): Promise<boolean> {
  if (!existsSync(ADMIN_STATE)) return false;

  const context = await request.newContext({
    baseURL,
    storageState: ADMIN_STATE,
  });
  try {
    const me = await context.get("/api/users/me", { failOnStatusCode: false });
    return me.ok();
  } catch {
    return false;
  } finally {
    await context.dispose();
  }
}
