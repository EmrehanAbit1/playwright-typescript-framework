import { type Page, type Locator, expect } from "@playwright/test";
import log from "./logger";

/**
 * Deterministic waits, available in page objects as `this.wait`.
 * All timeouts are in seconds.
 */
export class WaitHelpers {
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
   * Waits for a locator to be visible.
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forVisible(locator: Locator, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for visible", { timeoutSeconds });
    await expect(locator).toBeVisible({ timeout: timeout });
  }

  /**
   * Waits for a locator to be hidden (or detached).
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forHidden(locator: Locator, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for hidden", { timeoutSeconds });
    await expect(locator).toBeHidden({ timeout: timeout });
  }

  /**
   * Waits for the page's DOM to be loaded (`domcontentloaded`).
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forPageReady(timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for page ready", { timeoutSeconds });
    await this.page.waitForLoadState("domcontentloaded", { timeout });
  }

  /**
   * Waits for the page URL to match a pattern.
   * @param pattern - Glob string or RegExp.
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forUrl(pattern: string | RegExp, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for URL", { pattern: String(pattern), timeoutSeconds });
    await this.page.waitForURL(pattern, { timeout: timeout });
  }

  /**
   * Waits for a network response whose URL matches a pattern. Start waiting
   * before the action that triggers the request.
   * @param urlPattern - Substring of the URL, or a RegExp.
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forApiResponse(urlPattern: string | RegExp, timeoutSeconds = 15): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for API response", { urlPattern: String(urlPattern), timeoutSeconds });
    await this.page.waitForResponse(
      (resp) => {
        const url = resp.url();
        return typeof urlPattern === "string" ? url.includes(urlPattern) : urlPattern.test(url);
      },
      { timeout }
    );
  }

  /**
   * Fixed pause — a last resort; prefer the deterministic waits above.
   * @param seconds - How long to pause, in seconds.
   */
  async sleep(seconds: number): Promise<void> {
    const ms = this.toMs(seconds);
    log.warn("Sleep called (prefer deterministic waits)", { ms });

    // eslint-disable-next-line playwright/no-wait-for-timeout
    await this.page.waitForTimeout(ms);
  }

  /**
   * If the source locator becomes visible within timeout, clicks the target locator.
   * Returns true if clicked, false if skipped.
   *
   * @param source - Locator to check for visibility.
   * @param target - Locator to click if source is visible.
   * @param timeoutSeconds - Max seconds to wait for source to appear.
   */
  async clickIfVisible(source: Locator, target: Locator, timeoutSeconds = 5): Promise<boolean> {
    const timeout = this.toMs(timeoutSeconds);

    try {
      await expect(source).toBeVisible({ timeout });
      await expect(target).toBeVisible({ timeout });
      await expect(target).toBeEnabled({ timeout });
      await target.click();
      log.info("Optional UI step handled (clicked).");
      return true;
    } catch {
      log.debug("Optional UI step not shown (skipped).");
      return false;
    }
  }

  /**
   * Waits for a locator to be focused.
   * @param locator - Target locator.
   * @param timeoutSeconds - Timeout in seconds.
   */
  async forFocused(locator: Locator, timeoutSeconds = 10): Promise<void> {
    const timeout = this.toMs(timeoutSeconds);
    log.debug("Wait for focused", { timeoutSeconds });
    await expect(locator).toBeFocused({ timeout });
  }

  /**
   * Waits until the locator resolves to the expected number of elements.
   * Uses Playwright's auto-retrying assertion mechanism.
   *
   * @param locator - Target locator (can resolve to multiple elements)
   * @param count - Expected number of matched elements
   * @param timeoutSeconds - Maximum wait time in seconds (default: 10)
   */
  async forCount(locator: Locator, count: number, timeoutSeconds = 10): Promise<void> {
    await expect(locator).toHaveCount(count, {
      timeout: this.toMs(timeoutSeconds)
    });
  }
}
