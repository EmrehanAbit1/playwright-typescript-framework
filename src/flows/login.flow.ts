import { Page } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { env } from "../config/env";
import { step } from "../utils/step";

/**
 * Provides business level login actions
 */
export class LoginFlow {
  private readonly loginPage: LoginPage;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
  }

  @step("Login With Test User")
  async loginWithTestUser(): Promise<void> {
    await this.loginPage.login(env.testUser, env.testPassword);
  }

  @step("Verify Successful Login")
  async verifySuccessfulLogin(): Promise<void> {
    await this.loginPage.verifyLoginSuccessful();
  }
}
