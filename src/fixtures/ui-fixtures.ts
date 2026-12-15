import { test as baseTest, expect } from "./test-fixtures";
import { NavigationFlow } from "../flows/navigation.flow";
import { LoginFlow } from "../flows/login.flow";
import log from "../utils/logger";
import { InventoryPage } from "../pages/inventory.page";

type UiFixtures = {
  navigation: NavigationFlow;
  login: LoginFlow;
  inventoryPage: InventoryPage;
  setupUi: void;
};

export const test = baseTest.extend<UiFixtures>({
  navigation: async ({ page }, use) => {
    await use(new NavigationFlow(page));
  },

  login: async ({ page }, use) => {
    await use(new LoginFlow(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  // Runs around every UI test: opens the app before it, and keeps a full-page
  // screenshot when it fails. When a test user is configured the "auth-setup"
  // project has signed in once already (storageState), so the test starts
  // signed in and never logs in itself.
  setupUi: [
    async ({ navigation, page, ctx: _ctx, testLog: _testLog }, use, testInfo) => {
      await navigation.openHome();
      await use();

      if (testInfo.status === "failed" || testInfo.status === "timedOut") {
        const screenshotPath = `reports/screenshots/${testInfo.title.replace(/[^a-zA-Z0-9]/g, "_")}-${Date.now()}.png`;
        try {
          await page.screenshot({ path: screenshotPath, fullPage: true });
          await testInfo.attach("failure-screenshot", {
            path: screenshotPath,
            contentType: "image/png"
          });
          log.error(`Screenshot saved: ${screenshotPath}`);
        } catch {
          log.warn("Could not capture failure screenshot (page may have closed)");
        }
      }
    },
    { auto: true }
  ]
});

export { expect };
