import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const env = {
  baseUrl: process.env.BASE_URL ?? "",
  /** Where the API tests send their requests; the app's own URL when not set. */
  apiBaseUrl: process.env.API_BASE_URL || process.env.BASE_URL || "",
  headless: process.env.HEADLESS !== "false",
  /** Browsers the UI tests run on (see BROWSERS in playwright.config.ts). */
  browsers: (process.env.BROWSERS || "chromium")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter((name) => name !== ""),
  ci: !!process.env.CI,

  testUser: process.env.TEST_USERNAME ?? "",
  testPassword: process.env.TEST_PASSWORD ?? ""
};

/** Where the signed-in session is kept between the auth setup and the tests. */
export const AUTH_FILE = "reports/.auth/user.json";

/**
 * The run signs in once (tests/auth.setup.ts) when a test user is configured.
 * Leave TEST_USERNAME empty for an app that needs no sign-in.
 */
export const signInEnabled = env.testUser !== "";

/**
 * Validates required environment variables and throws a clear error if missing.
 */
export function validateEnv(): void {
  if (!env.baseUrl) {
    throw new Error("BASE_URL is missing. Copy .env.example to .env and set it.");
  }
  if (signInEnabled && !env.testPassword) {
    throw new Error("TEST_PASSWORD is missing: TEST_USERNAME is set, so the run signs in.");
  }
}
