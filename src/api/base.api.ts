import { expect } from "@playwright/test";
import type { ApiHelper, ApiResult } from "../utils/api-helper";
import { step } from "../utils/step";

/**
 * Base class for API objects — the API counterpart of BasePage.
 *
 * An API object wraps one resource (e.g. /posts): a method per request, and
 * `verify...()` methods that check the response of the request sent last. The
 * spec then reads like a UI spec: send, verify, verify.
 */
export class BaseApi {
  protected readonly api: ApiHelper;

  private response: ApiResult<unknown> | null = null;

  /**
   * @param api - The `api` fixture.
   */
  constructor(api: ApiHelper) {
    this.api = api;
  }

  /**
   * Keeps a response so the `verify...()` methods can check it.
   * @param response - What the request returned.
   */
  protected remember<T>(response: ApiResult<T>): void {
    this.response = response;
  }

  /**
   * Returns the response of the request sent last.
   */
  protected last<T>(): ApiResult<T> {
    if (!this.response) {
      throw new Error("No response to verify: send a request first.");
    }
    return this.response as ApiResult<T>;
  }

  /**
   * @param expected - HTTP status code the last request should have returned.
   */
  @step("Verify Response Status")
  async verifyStatus(expected: number): Promise<void> {
    const response = this.last();
    expect(response.status, `Status of ${response.url}`).toBe(expected);
  }
}
