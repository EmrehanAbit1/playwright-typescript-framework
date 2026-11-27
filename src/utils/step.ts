import { test } from "@playwright/test";

/**
 * Method decorator that wraps the method body inside `test.step()`.
 * Allure (and the Playwright HTML reporter) will display each decorated
 * method as a named, collapsible step in the report.
 *
 * Uses TC39 Stage 3 decorator format (TypeScript 5 / Playwright native).
 *
 * Usage:
 *   @step("Open Cart")
 *   async openCart() { ... }
 *
 * If no label is supplied the method name is used, converted from camelCase to
 * a readable title (e.g. openCart -> "Open Cart").
 */
export function step<This, Args extends unknown[], Return>(label?: string) {
  return function (
    originalMethod: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>
  ) {
    const stepName = label ?? camelToTitle(String(context.name));

    async function replacementMethod(this: This, ...args: Args): Promise<Return> {
      return test.step(stepName, async () => originalMethod.call(this, ...args));
    }

    return replacementMethod;
  };
}

function camelToTitle(name: string): string {
  return name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}
