import { Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { ctx } from "../utils/context-provider";
import { step } from "../utils/step";

/**
 * EXAMPLE page object: the sign-in screen of the demo shop that .env.example
 * points at (https://www.saucedemo.com). Replace the locators with the ones of
 * your own app's sign-in screen; tests/auth.setup.ts uses this class to sign in
 * once per run.
 */
export class LoginPage extends BasePage {
  private readonly usernameField = this.byRole("textbox", "Username");
  private readonly passwordField = this.byRole("textbox", "Password");
  private readonly loginButton = this.byRole("button", "Login");
  // Only a signed-in user sees the menu button.
  private readonly signedInIndicator = this.byRole("button", "Open Menu");

  constructor(page: Page) {
    super(page);
  }

  /**
   * @param username - Login name.
   * @param password - Login password.
   */
  @step("Login")
  async login(username: string, password: string): Promise<void> {
    ctx().set("auth.username", username);
    await this.safeFill(this.usernameField, username);
    await this.safeFill(this.passwordField, password);
    await this.safeClick(this.loginButton);
  }

  @step("Verify Login Successful")
  async verifyLoginSuccessful(): Promise<void> {
    await this.assert.visible(this.signedInIndicator, 30, "The app should open after sign-in");
  }

  @step("Verify Login Screen Visible")
  async verifyLoginScreenVisible(): Promise<void> {
    await this.assert.visible(this.loginButton, 30, "The sign-in screen should be shown");
  }
}
