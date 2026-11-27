import { request, type APIRequestContext, type APIResponse } from "@playwright/test";
import { env } from "../config/env";
import log from "./logger";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiRequestOptions = {
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean>;
  body?: unknown;
  timeoutMs?: number;
};

export type ApiResult<T> = {
  status: number;
  ok: boolean;
  url: string;
  headers: Record<string, string>;
  /** The parsed body, when the response is JSON. */
  data?: T;
  /** The raw body, when the response is not JSON. */
  text?: string;
};

/**
 * HTTP client built on top of Playwright's APIRequestContext.
 * API tests get one through the `api` fixture; it also serves for seeding data
 * or health checks from a UI test.
 */
export class ApiHelper {
  private readonly api: APIRequestContext;

  private constructor(api: APIRequestContext) {
    this.api = api;
  }

  /**
   * Creates an ApiHelper instance.
   * @param baseURL - Root of the API; API_BASE_URL (or BASE_URL) from env by default.
   * @returns ApiHelper instance
   */
  static async create(baseURL: string = env.apiBaseUrl): Promise<ApiHelper> {
    if (!baseURL) {
      throw new Error("No API base URL. Check API_BASE_URL / BASE_URL in .env or CI variables.");
    }

    const api = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        "content-type": "application/json"
      }
    });

    return new ApiHelper(api);
  }

  /**
   * Dispose underlying API context.
   */
  async dispose(): Promise<void> {
    await this.api.dispose();
  }

  // ─────────────────────────────────────────────────────────────
  // Core request
  // ─────────────────────────────────────────────────────────────

  /**
   * Sends an HTTP request and returns a parsed result. A 4xx / 5xx answer is
   * returned like any other, not thrown: check `status` or `ok`.
   * @param method - HTTP method
   * @param endpoint - relative endpoint (e.g. "/api/health") or full URL
   * @param options - request options (headers, query, body, timeout)
   */
  async send<T>(
    method: HttpMethod,
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResult<T>> {
    const url = this.buildUrl(endpoint, options.query);
    const timeout = options.timeoutMs ?? 30_000;

    log.info("API request", { method, url });

    const resp = await this.api.fetch(url, {
      method,
      headers: options.headers,
      data: options.body,
      timeout
    });

    return await this.toResult<T>(resp, url);
  }

  /**
   * Builds URL with query parameters.
   * @param endpoint - relative endpoint or full URL
   * @param query - parameters to append
   */
  private buildUrl(endpoint: string, query?: ApiRequestOptions["query"]): string {
    if (!query || Object.keys(query).length === 0) return endpoint;

    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      params.set(k, String(v));
    }

    const sep = endpoint.includes("?") ? "&" : "?";
    return `${endpoint}${sep}${params.toString()}`;
  }

  /**
   * Converts Playwright APIResponse into ApiResult.
   * @param resp - response to convert
   * @param url - URL the request was sent to
   */
  private async toResult<T>(resp: APIResponse, url: string): Promise<ApiResult<T>> {
    const status = resp.status();
    const ok = resp.ok();
    const headers = resp.headers();

    // JSON when the body parses as JSON, the raw text otherwise.
    let data: T | undefined;
    let text: string | undefined;

    try {
      data = (await resp.json()) as T;
    } catch {
      try {
        text = await resp.text();
      } catch {
        // ignore
      }
    }

    if (!ok) {
      log.error("API response NOT ok", { url, status, body: text ?? data });
    } else {
      log.debug("API response ok", { url, status });
    }

    return { status, ok, url, headers, data, text };
  }

  // ─────────────────────────────────────────────────────────────
  // Verb helpers
  // ─────────────────────────────────────────────────────────────

  async get<T>(endpoint: string, options?: Omit<ApiRequestOptions, "body">): Promise<ApiResult<T>> {
    return await this.send<T>("GET", endpoint, options);
  }

  async post<T>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResult<T>> {
    return await this.send<T>("POST", endpoint, options);
  }

  async put<T>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResult<T>> {
    return await this.send<T>("PUT", endpoint, options);
  }

  async patch<T>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResult<T>> {
    return await this.send<T>("PATCH", endpoint, options);
  }

  async delete<T>(endpoint: string, options?: ApiRequestOptions): Promise<ApiResult<T>> {
    return await this.send<T>("DELETE", endpoint, options);
  }

  // ─────────────────────────────────────────────────────────────
  // Convenience helpers: these throw when the request does not succeed,
  // for set-up steps where a failed call should stop the test at once.
  // ─────────────────────────────────────────────────────────────

  /**
   * GET that must succeed (2xx). Returns the response data.
   * @param endpoint - relative endpoint or full URL
   * @param options - request options (headers, query, timeout)
   */
  async getOk<T>(endpoint: string, options?: Omit<ApiRequestOptions, "body">): Promise<T> {
    const resp = await this.get<T>(endpoint, options);
    if (!resp.ok) {
      throw new Error(`GET ${resp.url} failed with status ${resp.status}`);
    }
    return resp.data as T;
  }

  /**
   * POST that must succeed (2xx). Returns the response data.
   * @param endpoint - relative endpoint or full URL
   * @param payload - request body
   * @param options - request options (headers, query, timeout)
   */
  async postOk<T>(
    endpoint: string,
    payload: Record<string, unknown>,
    options?: Omit<ApiRequestOptions, "body">
  ): Promise<T> {
    const resp = await this.post<T>(endpoint, { ...options, body: payload });
    if (!resp.ok) {
      throw new Error(`POST ${resp.url} failed with status ${resp.status}`);
    }
    return resp.data as T;
  }

  /**
   * Creates a resource a test needs and returns the response data.
   * @param endpoint - relative endpoint or full URL
   * @param payload - the resource to create
   */
  async seedData<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
    log.info("Seeding data via POST", { endpoint });
    return await this.postOk<T>(endpoint, payload);
  }

  /**
   * Health-check style GET: throws unless the answer is exactly 200.
   * @param endpoint - relative endpoint or full URL
   */
  async expect200(endpoint: string): Promise<void> {
    const resp = await this.get<unknown>(endpoint);
    if (resp.status !== 200) {
      throw new Error(`Expected 200 but got ${resp.status} for GET ${resp.url}`);
    }
    log.info("Health check OK", { endpoint });
  }
}
