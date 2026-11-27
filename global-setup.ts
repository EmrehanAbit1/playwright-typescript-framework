import { AUTH_FILE, validateEnv } from "./src/config/env";
import * as fs from "fs";
import * as path from "path";

/**
 * Runs once before all tests.
 * Use this for environment validation and one-time setup steps.
 */
export default async function globalSetup(): Promise<void> {
  validateEnv();

  if (fs.existsSync("reports/allure-results")) {
    fs.rmSync("reports/allure-results", { recursive: true });
  }

  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
}
