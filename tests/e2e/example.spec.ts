import { test } from "../../src/fixtures/ui-fixtures";

// EXAMPLE test against the demo shop: delete it, with
// src/pages/inventory.page.ts, once your own tests exist.
test(
  "Example - A product can be added to the cart",
  { tag: "@smoke" },
  async ({ inventoryPage }) => {
    await inventoryPage.open();
    await inventoryPage.verifyLoaded();
    await inventoryPage.addToCart("Sauce Labs Backpack");
    await inventoryPage.verifyInCart("Sauce Labs Backpack");
    await inventoryPage.verifyCartCount(1);
  }
);
