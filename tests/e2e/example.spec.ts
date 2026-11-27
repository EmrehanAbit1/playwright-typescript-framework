import { test } from "../../src/fixtures/ui-fixtures";
import { InventoryPage } from "../../src/pages/inventory.page";

// EXAMPLE test against the demo shop: delete it, with
// src/pages/inventory.page.ts, once your own tests exist.
test("Example - A product can be added to the cart", { tag: "@smoke" }, async ({ page }) => {
  const inventory = new InventoryPage(page);

  await inventory.open();
  await inventory.verifyLoaded();
  await inventory.addToCart("Sauce Labs Backpack");
  await inventory.verifyInCart("Sauce Labs Backpack");
  await inventory.verifyCartCount(1);
});
