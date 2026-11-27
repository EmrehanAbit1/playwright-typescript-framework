import { defineConfig } from "@playwright/test";
import { AUTH_FILE, env, signInEnabled } from "./src/config/env";

const CI_VIEWPORT = { width: 1920, height: 1080 };

// Chromium-based browsers: a fixed viewport on CI, the maximized window locally
// (the flag has no effect on macOS — there the window keeps its default size).
const chromiumWindow = env.ci
  ? { viewport: CI_VIEWPORT }
  : { viewport: null, launchOptions: { args: ["--start-maximized"] } };

// The browsers the UI tests can run on. Which of them a run uses comes from
// BROWSERS in .env (comma-separated, e.g. "chromium,firefox"). "edge" and
// "chrome" are the browsers installed on the machine; the others are
// Playwright's own builds (`npx playwright install`).
const BROWSERS = {
  chromium: { browserName: "chromium" as const, ...chromiumWindow },
  firefox: { browserName: "firefox" as const, viewport: CI_VIEWPORT },
  webkit: { browserName: "webkit" as const, viewport: CI_VIEWPORT },
  edge: { browserName: "chromium" as const, channel: "msedge", ...chromiumWindow },
  chrome: { browserName: "chromium" as const, channel: "chrome", ...chromiumWindow }
};

type BrowserName = keyof typeof BROWSERS;

const browsers = env.browsers.map((name): BrowserName => {
  if (!(name in BROWSERS)) {
    throw new Error(
      `BROWSERS has "${name}"; the known browsers are ${Object.keys(BROWSERS).join(", ")}.`
    );
  }
  return name as BrowserName;
});

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: env.ci,
  retries: env.ci ? 3 : 0,
  workers: env.ci ? 1 : undefined,

  reporter: [
    ["line"],
    ...(env.ci ? [["junit", { outputFile: "reports/test-results/junit.xml" }] as const] : []),
    ["allure-playwright", { resultsDir: "reports/allure-results" }]
  ],

  timeout: 180_000,
  expect: { timeout: 10_000 },

  outputDir: "reports/test-results",

  globalSetup: "./global-setup",
  globalTeardown: "./global-teardown",

  use: {
    baseURL: env.baseUrl,
    headless: env.headless,
    trace: env.ci ? "retain-on-failure" : "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 30_000,
    navigationTimeout: 60_000
  },

  projects: [
    // Signs in once, on the first browser, and saves the session to AUTH_FILE,
    // so the UI tests start already signed in and never log in themselves.
    // Only part of the run when a test user is configured (TEST_USERNAME).
    ...(signInEnabled
      ? [
          {
            name: "auth-setup",
            testMatch: /auth\.setup\.ts/,
            timeout: 300_000,
            use: BROWSERS[browsers[0]]
          }
        ]
      : []),

    // UI tests: one project per browser in BROWSERS.
    ...browsers.map((name) => ({
      name,
      testDir: "./tests/e2e",
      dependencies: signInEnabled ? ["auth-setup"] : [],
      use: { ...BROWSERS[name], storageState: signInEnabled ? AUTH_FILE : undefined }
    })),

    // API tests: plain HTTP, no browser and no sign-in.
    { name: "api", testDir: "./tests/api" }
  ]
});
