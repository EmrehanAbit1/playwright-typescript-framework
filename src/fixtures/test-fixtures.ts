import { test as base, expect } from "@playwright/test";
import log from "../utils/logger";
import type { TestContext } from "../utils/test-context";
import { InMemoryTestContext } from "../utils/test-context";
import { activateContext, deactivateContext } from "../utils/context-provider";

type CoreFixtures = {
  ctx: TestContext;
  testLog: void;
};

/**
 * What every test gets, UI and API alike: a fresh test context and a log of
 * its start and outcome. Nothing here asks for `page`, so a test that never
 * touches the UI does not open a browser.
 */
export const test = base.extend<CoreFixtures>({
  ctx: [
    async ({}, use) => {
      const context = new InMemoryTestContext();
      activateContext(context);
      await use(context);
      deactivateContext();
      context.clear();
    },
    { auto: true }
  ],

  testLog: [
    async ({}, use, testInfo) => {
      log.testStart(testInfo.title);
      log.info(`Project: ${testInfo.project.name} | File: ${testInfo.file}`);
      if (testInfo.tags.length > 0) log.info(`Tags: ${testInfo.tags.join(", ")}`);

      await use();

      const status =
        testInfo.status === "passed"
          ? "passed"
          : testInfo.status === "skipped"
            ? "skipped"
            : "failed";
      if (status === "failed") {
        for (const err of testInfo.errors) {
          log.error(`Error: ${err.message ?? "Unknown error"}`);
        }
      }
      log.testEnd(testInfo.title, status);
    },
    { auto: true }
  ]
});

export { expect };
