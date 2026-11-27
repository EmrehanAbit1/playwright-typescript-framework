import { test as setup } from "@playwright/test";
import { LoginPage } from "../src/pages/login.page";
import { NavigationFlow } from "../src/flows/navigation.flow";
import { AUTH_FILE, env } from "../src/config/env";
import { InMemoryTestContext } from "../src/utils/test-context";
import { activateContext, deactivateContext } from "../src/utils/context-provider";

// Signs in once per run and saves the session; the tests load it through
// `storageState` (playwright.config.ts). Runs only when TEST_USERNAME is set.
setup("authenticate", async ({ page }) => {
  const context = new InMemoryTestContext();
  activateContext(context);

  const navigation = new NavigationFlow(page);
  await navigation.openHome();

  const loginPage = new LoginPage(page);
  await loginPage.login(env.testUser, env.testPassword);
  await loginPage.verifyLoginSuccessful();

  await page.context().storageState({ path: AUTH_FILE });
  deactivateContext();
});
