import { Page, Locator, FrameLocator, expect } from "@playwright/test";
import { WaitHelpers } from "../utils/wait-helpers";
import { AssertionHelpers } from "../utils/assertion-helpers";
import log from "../utils/logger";

/**
 * Base class for all page objects.
 * Provides the locator builders, the safe interaction layer and the wait /
 * assertion helpers. All timeouts are in seconds.
 */
export class BasePage {
  protected readonly page: Page;

  /** Deterministic waits (`this.wait.forVisible(...)`). */
  public readonly wait: WaitHelpers;

  /** Assertions (`this.assert.visible(...)`). */
  public readonly assert: AssertionHelpers;

  /**
   * @param page - Playwright Page instance.
   */
  constructor(page: Page) {
    this.page = page;
    this.wait = new WaitHelpers(page);
    this.assert = new AssertionHelpers(page);
  }

  /**
   * Converts seconds to milliseconds.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected toMs(timeoutSeconds: number): number {
    return Math.max(0, timeoutSeconds) * 1000;
  }

  // ─────────────────────────────────────────────
  // Locator builders
  // ─────────────────────────────────────────────

  /**
   * Returns locator by test id.
   * @param testId - Value of the `data-testid` attribute.
   */
  protected byTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  /**
   * Returns locator by CSS selector.
   * @param selector - CSS selector.
   */
  protected byCss(selector: string): Locator {
    return this.page.locator(selector);
  }

  /**
   * Returns locator by ARIA role and accessible name.
   * @param role - ARIA role, e.g. "button", "textbox", "heading".
   * @param name - Accessible name (substring, case-insensitive).
   */
  protected byRole(role: Parameters<Page["getByRole"]>[0], name: string): Locator {
    return this.page.getByRole(role, { name });
  }

  /**
   * Returns locator by visible text (substring, case-insensitive).
   * @param text - Text the element contains.
   */
  protected byText(text: string): Locator {
    return this.page.getByText(text);
  }

  /**
   * Returns locator by visible text (whole text, case-sensitive).
   * @param text - Exact text of the element.
   */
  protected byExactText(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }

  /**
   * Returns the n-th element matching a CSS selector.
   * @param selector - CSS selector.
   * @param index - Zero-based position among the matches.
   */
  protected byCssIndex(selector: string, index: number): Locator {
    return this.page.locator(selector).nth(index);
  }

  /**
   * Returns a frame locator, for elements inside an iframe.
   * @param selector - CSS selector of the iframe.
   */
  protected byFrameLocator(selector: string): FrameLocator {
    return this.page.frameLocator(selector);
  }

  /**
   * Returns locator by CSS selector, narrowed to elements containing a text.
   * @param selector - CSS selector.
   * @param text - Text the element contains.
   */
  protected byCssWithText(selector: string, text: string): Locator {
    return this.page.locator(selector, { hasText: text });
  }

  /**
   * Returns the n-th element matching a CSS selector and containing a text.
   * @param selector - CSS selector.
   * @param text - Text the element contains.
   * @param index - Zero-based position among the matches.
   */
  protected byCssWithTextIndex(selector: string, text: string, index = 0): Locator {
    return this.page.locator(selector, { hasText: text }).nth(index);
  }

  // ─────────────────────────────────────────────
  // Navigation
  // ─────────────────────────────────────────────

  /**
   * Opens a path (relative to BASE_URL) or a full URL.
   * @param path - Path or URL to open.
   */
  async navigate(path: string): Promise<void> {
    log.info("Navigating", { path });
    await this.page.goto(path, { waitUntil: "commit" });
    await this.wait.forPageReady(30);
  }

  // ─────────────────────────────────────────────
  // Safe interactions
  // ─────────────────────────────────────────────

  /**
   * Click safely after visible & enabled.
   * @param locator - Locator to click.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeClick(locator: Locator, timeoutSeconds = 20): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });

    await locator.click();
  }

  /**
   * Right click safely after visible & enabled.
   * @param locator - Locator to right click.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeRightClick(locator: Locator, timeoutSeconds = 20): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });
    await locator.click({ button: "right" });
  }

  /**
   * Hover safely after visible & enabled.
   * @param locator - Locator to hover.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeHover(locator: Locator, timeoutSeconds = 20): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });
    await locator.hover();
  }

  /**
   * Fill safely after visible & enabled. Replaces what the field holds.
   * @param locator - Field to fill.
   * @param value - Text to put into it.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeFill(locator: Locator, value: string, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);

    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });

    await locator.fill("");
    await locator.fill(value);
  }

  /**
   * Type key by key, for fields that react to each keystroke.
   * @param locator - Field to type into.
   * @param value - Text to type.
   * @param timeoutSeconds - Timeout in seconds.
   * @param delayMs - Pause between keystrokes, in milliseconds.
   */
  protected async safeType(
    locator: Locator,
    value: string,
    timeoutSeconds = 10,
    delayMs = 0
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);

    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });

    await locator.fill("");
    await locator.type(value, { delay: delayMs });
  }

  /**
   * Select an option of a native `<select>` element.
   * @param locator - The select element.
   * @param option - Option value, label or index (or several values).
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeSelectOption(
    locator: Locator,
    option: string | string[] | { value?: string; label?: string; index?: number },
    timeoutSeconds = 10
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);

    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });

    await locator.selectOption(option);
  }

  /**
   * Returns the trimmed text of an element, once it is visible.
   * @param locator - Element to read.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async getText(locator: Locator, timeoutSeconds = 10): Promise<string> {
    const timeout = this.toMs(timeoutSeconds);

    await expect(locator).toBeVisible({ timeout });

    return (await locator.textContent())?.trim() ?? "";
  }

  /**
   * Tells whether an element becomes visible within the timeout. Unlike an
   * assertion it never fails the test — use it for optional UI.
   * @param locator - Element to look for.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async isVisible(locator: Locator, timeoutSeconds = 10): Promise<boolean> {
    const timeout = this.toMs(timeoutSeconds);

    try {
      await expect(locator).toBeVisible({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clicks an element repeatedly until another one becomes visible, for
   * controls whose first click does not always register.
   * @param locatorToCheck - Element that should become visible.
   * @param locatorToClick - Element to click.
   * @param index - Zero-based position of the element to click among its matches.
   * @param loopIndex - Maximum number of attempts.
   */
  protected async clickUntilVisible(
    locatorToCheck: Locator,
    locatorToClick: Locator,
    index: number,
    loopIndex: number
  ): Promise<void> {
    return this.clickUntilState(locatorToCheck, locatorToClick, index, loopIndex, "visible");
  }

  /**
   * Clicks an element repeatedly until another one disappears.
   * @param locatorToCheck - Element that should disappear.
   * @param locatorToClick - Element to click.
   * @param index - Zero-based position of the element to click among its matches.
   * @param loopIndex - Maximum number of attempts.
   */
  protected async clickUntilInvisible(
    locatorToCheck: Locator,
    locatorToClick: Locator,
    index: number,
    loopIndex: number
  ): Promise<void> {
    return this.clickUntilState(locatorToCheck, locatorToClick, index, loopIndex, "hidden");
  }

  private async clickUntilState(
    locatorToCheck: Locator,
    locatorToClick: Locator,
    index: number,
    loopIndex: number,
    state: "visible" | "hidden"
  ): Promise<void> {
    for (let i = 0; i < loopIndex; i++) {
      const isVisible = await locatorToCheck.first().isVisible();

      if (state === "visible" ? isVisible : !isVisible) {
        return;
      }

      try {
        await this.safeClick(locatorToClick.nth(index));
      } catch {
        // click failed, continue retrying
      }

      try {
        await locatorToCheck.first().waitFor({
          state,
          timeout: 5000
        });
        return;
      } catch {
        // target state not reached yet, continue retrying
      }
    }

    throw new Error(
      `Element did not become ${state === "visible" ? "visible" : "hidden"} after ${loopIndex} attempts.`
    );
  }

  /**
   * Presses a key on the page (e.g. "Enter", "Escape", "Control+A").
   * @param key - Key or key combination.
   */
  protected async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /**
   * Presses a key with the focus on an element.
   * @param locator - Element to focus.
   * @param key - Key or key combination.
   */
  protected async pressKeyOn(locator: Locator, key: string): Promise<void> {
    await locator.press(key);
  }

  /**
   * Types text into whatever has the focus.
   * @param text - Text to type.
   */
  protected async typeText(text: string): Promise<void> {
    await this.page.keyboard.type(text);
  }

  /**
   * Clicks the body of an iframe (e.g. to focus a rich-text editor).
   * @param frameLocator - The iframe.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeClickInFrame(frameLocator: FrameLocator, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    const body = frameLocator.locator("body");
    await expect(body).toBeVisible({ timeout });
    await body.click();
  }

  /**
   * Fills the body of an iframe (e.g. a rich-text editor).
   * @param frameLocator - The iframe.
   * @param value - Text to put into it.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeFillInFrame(
    frameLocator: FrameLocator,
    value: string,
    timeoutSeconds = 10
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    const body = frameLocator.locator("body");
    await expect(body).toBeVisible({ timeout });
    await body.fill(value);
  }

  /**
   * Double click safely after visible & enabled.
   * @param locator - Locator to double click.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeDoubleClick(locator: Locator, timeoutSeconds = 20): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    await expect(locator).toBeVisible({ timeout });
    await expect(locator).toBeEnabled({ timeout });
    await locator.dblclick();
  }

  /**
   * Drags an element onto another with real mouse moves, for drag-and-drop
   * implementations that ignore synthetic drag events.
   * @param source - Element to drag.
   * @param target - Element to drop it on.
   * @param timeoutSeconds - Timeout in seconds.
   */
  protected async safeDragDrop(
    source: Locator,
    target: Locator,
    timeoutSeconds = 20
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    await expect(source).toBeVisible({ timeout });
    await expect(source).toBeEnabled({ timeout });
    await expect(target).toBeVisible({ timeout });
    await expect(target).toBeEnabled({ timeout });
    await source.scrollIntoViewIfNeeded();
    await target.scrollIntoViewIfNeeded();

    const sourceBox = await source.boundingBox();
    const targetBox = await target.boundingBox();

    if (!sourceBox || !targetBox) {
      throw new Error("Could not resolve source/target positions for drag-and-drop.");
    }

    const startX = sourceBox.x + sourceBox.width / 2;
    const startY = sourceBox.y + sourceBox.height / 2;
    const endX = targetBox.x + targetBox.width / 2;
    const endY = targetBox.y + targetBox.height / 2;

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(endX, endY, { steps: 40 });
    await this.page.mouse.up();
  }
}
