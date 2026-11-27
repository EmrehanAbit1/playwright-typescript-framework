import { type Page, type Locator, expect } from "@playwright/test";
import log from "./logger";

/**
 * Assertions, available in page objects as `this.assert`.
 * All timeouts are in seconds; `message` is what the report shows on failure.
 */
export class AssertionHelpers {
  private readonly page: Page;

  /**
   * @param page - Playwright Page instance.
   */
  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Converts seconds to milliseconds.
   * @param timeoutSeconds - Timeout in seconds.
   */
  private toMs(timeoutSeconds: number): number {
    return Math.max(0, timeoutSeconds) * 1000;
  }

  /**
   * Asserts locator visible.
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async visible(locator: Locator, timeoutSeconds: number, message?: string): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert visible", { timeout, message });
    await expect(locator, message).toBeVisible({ timeout });
  }

  /**
   * Asserts locator hidden.
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async hidden(locator: Locator, timeoutSeconds: number, message?: string): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert hidden", { timeout, message });
    await expect(locator, message).toBeHidden({ timeout });
  }

  /**
   * Asserts the element's text contains a value.
   * @param locator - Target locator.
   * @param text - Text the element should contain.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async containsText(
    locator: Locator,
    text: string,
    timeoutSeconds: number,
    message?: string
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert contains text", { text, timeout, message });
    await expect(locator, message).toContainText(text, { timeout });
  }

  /**
   * Asserts the element's whole text equals a value.
   * @param locator - Target locator.
   * @param text - Text the element should have.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async exactText(
    locator: Locator,
    text: string,
    timeoutSeconds: number,
    message?: string
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert exact text", { text, timeout, message });
    await expect(locator, message).toHaveText(text, { timeout });
  }

  /**
   * Asserts an input holds no value, or an element has no content.
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async empty(locator: Locator, timeoutSeconds: number, message?: string): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert empty", { timeout, message });
    await expect(locator, message).toBeEmpty({ timeout });
  }

  /**
   * Asserts page title.
   * @param expected - Expected title, or a RegExp it should match.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async pageTitle(
    expected: string | RegExp,
    timeoutSeconds: number,
    message?: string
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert page title", { expected: String(expected), timeout });
    await expect(this.page, message).toHaveTitle(expected, { timeout });
  }

  /**
   * Asserts an attribute of the element has a value.
   * @param locator - Target locator.
   * @param attribute - Attribute name.
   * @param expected - Value the attribute should have.
   * @param timeoutSeconds - Timeout in seconds.
   * @param message - Optional assertion message.
   */
  async hasAttribute(
    locator: Locator,
    attribute: string,
    expected: string,
    timeoutSeconds: number,
    message?: string
  ): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Assert has attribute", { attribute, expected, timeout, message });
    await expect(locator, message).toHaveAttribute(attribute, expected, { timeout });
  }

  /**
   * Asserts a string that was already read contains a value (no waiting).
   * @param actual - String to check.
   * @param expected - Substring it should contain.
   * @param message - Optional assertion message.
   */
  async stringContains(actual: string, expected: string, message?: string): Promise<void> {
    log.debug("Assert string contains", { actual, expected, message });
    expect(actual, message).toContain(expected);
  }
}
