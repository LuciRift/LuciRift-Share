import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

/**
 * The suite drives the real application: the Nest backend on 8080 and the
 * Next frontend on 3000, which proxies `/api` to it through
 * `src/pages/api/[...all].tsx`.
 *
 * Tests share one database and build on each other's state (an account has to
 * exist before anything can be signed into), so they run serially in a single
 * worker rather than in parallel.
 */
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],

  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],

  // Skipped when E2E_BASE_URL points at something already running.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        {
          // `prod` migrates and seeds before starting, so a deleted database
          // is rebuilt from scratch on every run.
          command: "npm run prod",
          cwd: "../backend",
          url: "http://localhost:8080/api/health",
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
          stdout: "pipe",
          stderr: "pipe",
          env: {
            DATABASE_URL: "file:../data/e2e.db?connection_limit=1",
            NODE_ENV: "production",
          },
        },
        {
          command: "npm run start",
          url: "http://localhost:3000",
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
          stdout: "pipe",
          stderr: "pipe",
          env: { API_URL: "http://localhost:8080" },
        },
      ],
});
