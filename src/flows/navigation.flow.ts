import { Page } from "@playwright/test";
import { BasePage } from "../pages/base.page";
import { step } from "../utils/step";

/**
 * NavigationFlow represents high-level navigation actions.
 * It hides low-level page operations from test files.
 */
export class NavigationFlow {
  private readonly basePage: BasePage;

  constructor(page: Page) {
    this.basePage = new BasePage(page);
  }

  @step("Open Home Page")
  async openHome(): Promise<void> {
    await this.basePage.navigate("/");
  }
}
