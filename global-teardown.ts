import type { FullConfig } from "@playwright/test";
import { spawn, execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const RESULTS_DIR = "reports/allure-results";
const REPORT_DIR = "reports/allure-report";

/**
 * Hands a file to the program the OS opens it with — for the report, the
 * default browser. The helper ends as soon as it has handed the file over, so
 * nothing is left running after the test run and no console window shows up.
 */
function openWithDefaultApp(file: string): void {
  const [command, args]: [string, string[]] =
    process.platform === "win32"
      ? ["cmd", ["/c", "start", "", file]]
      : process.platform === "darwin"
        ? ["open", [file]]
        : ["xdg-open", [file]];
  const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
  // A report that cannot be opened must not fail the run: it is on disk anyway.
  child.on("error", () => undefined);
  child.unref();
}

async function globalTeardown(_config: FullConfig): Promise<void> {
  const isCI = !!process.env.CI;
  const hasResults = fs.existsSync(RESULTS_DIR);

  if (!isCI && hasResults) {
    // --single-file inlines the data into index.html, so the report opens
    // straight from disk, without a web server.
    try {
      execSync(`npx allure generate ${RESULTS_DIR} -o ${REPORT_DIR} --clean --single-file`, {
        stdio: "inherit"
      });
    } catch {
      // Allure needs Java. A machine without it still ran the tests: say why
      // there is no report instead of turning a finished run into a failure.
      console.warn(
        "\nAllure report not generated — the Allure CLI needs Java on the PATH. " +
          `The raw results are in ${RESULTS_DIR}.`
      );
      return;
    }
    openWithDefaultApp(path.resolve(REPORT_DIR, "index.html"));
  }
}

export default globalTeardown;
