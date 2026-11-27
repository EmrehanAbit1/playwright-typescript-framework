import { Locator, Page } from "@playwright/test";
import { BasePage } from "./base.page";
import { step } from "../utils/step";

/**
 * EXAMPLE page object: the product list of the demo shop
 * (https://www.saucedemo.com/inventory.html). It shows the shape every page
 * object follows — delete it together with tests/e2e/example.spec.ts once your
 * own pages exist.
 *
 *   - locators: `private readonly` fields at the top, never inside a method
 *   - actions: go through the `safe*` helpers of BasePage
 *   - checks: `verify...()` methods that assert internally and return nothing
 *   - every public method carries `@step(...)`, so it shows up in the report
 */
export class InventoryPage extends BasePage {
  private readonly path = "/inventory.html";

  private readonly title = this.byCss("[data-test='title']");
  private readonly items = this.byCss("[data-test='inventory-item']");
  private readonly cartBadge = this.byCss("[data-test='shopping-cart-badge']");

  // A locator that depends on a value is an arrow-function field.
  private readonly item = (name: string): Locator => this.items.filter({ hasText: name });
  private readonly addToCartButton = (name: string): Locator =>
    this.item(name).getByRole("button", { name: "Add to cart" });
  private readonly removeButton = (name: string): Locator =>
    this.item(name).getByRole("button", { name: "Remove" });

  constructor(page: Page) {
    super(page);
  }

  @step("Open Inventory")
  async open(): Promise<void> {
    await this.navigate(this.path);
  }

  @step("Verify Inventory Loaded")
  async verifyLoaded(): Promise<void> {
    await this.assert.exactText(this.title, "Products", 20, "The product list should open");
    await this.assert.visible(this.items.first(), 20, "The product list should show products");
  }

  /**
   * @param name - Product name as shown in the list.
   */
  @step("Add Product To Cart")
  async addToCart(name: string): Promise<void> {
    await this.safeClick(this.addToCartButton(name));
  }

  /**
   * @param name - Product name as shown in the list.
   */
  @step("Verify Product In Cart")
  async verifyInCart(name: string): Promise<void> {
    await this.assert.visible(this.removeButton(name), 10, `"${name}" should offer Remove`);
  }

  /**
   * @param count - Number the cart icon should show.
   */
  @step("Verify Cart Count")
  async verifyCartCount(count: number): Promise<void> {
    await this.assert.exactText(this.cartBadge, String(count), 10, "The cart icon should count");
  }
}
