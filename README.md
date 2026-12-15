# Playwright TypeScript Framework

[![Tests](https://github.com/EmrehanAbit1/playwright-typescript-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/EmrehanAbit1/playwright-typescript-framework/actions/workflows/tests.yml)

A base framework for UI and API test automation with Playwright and TypeScript.
Clone it, point it at your app, add a page object and a spec — the rest is
already wired. It runs on Windows, macOS and Linux.

## What you get

- **Page Object Model** with a `BasePage`: locator builders, a safe interaction
  layer (`safeClick`, `safeFill`, ...) and wait / assertion helpers
- **API testing** with a `BaseApi` and an HTTP client fixture — no browser opened
- **Fixtures**: page objects and API objects are handed to the test as fixtures,
  so a spec holds only its steps. The app is opened before each UI test, a
  failed test keeps a full-page screenshot, every test gets its own data context
  and run log
- **Sign-in once per run**: the session is saved and reused by every UI test
- **Cross-browser**: Chromium, Firefox, WebKit, Edge, Chrome — picked in `.env`
- **Allure report** opened automatically after a local run, with every page /
  API method as a named step; traces, videos and logs for failures
- **GitHub Actions** workflow: lint, type-check and all tests on three platforms
- **Working examples** against public demo targets: a UI test on
  [saucedemo.com](https://www.saucedemo.com) and one API test per HTTP method
  (GET, POST, PUT, PATCH, DELETE) on
  [JSONPlaceholder](https://jsonplaceholder.typicode.com)

## Setup

Requires Node.js 20+ and, for the Allure report, Java 8+ on the `PATH`.

```bash
npm ci
npx playwright install chromium
cp .env.example .env
npm test
```

The commands are the same on Windows (PowerShell), macOS and Linux. A fresh
clone runs the examples and passes.

## Configuration

Settings live in `.env` (gitignored):

| Variable        | Meaning                                                                |
| --------------- | ---------------------------------------------------------------------- |
| `BASE_URL`      | The app under test. Required.                                          |
| `BROWSERS`      | Browsers for the UI tests, comma-separated. Default `chromium`.        |
| `HEADLESS`      | `false` shows the browser; anything else runs headless.                |
| `TEST_USERNAME` | Test user. When set, the run signs in once. Leave empty if no sign-in. |
| `TEST_PASSWORD` | Its password.                                                          |
| `API_BASE_URL`  | Where the API tests send their requests. Falls back to `BASE_URL`.     |
| `LOG_LEVEL`     | Optional: `debug`, `info` (default), `warn`, `error`.                  |

`BROWSERS` takes `chromium`, `firefox`, `webkit` (Playwright's own builds:
`npx playwright install firefox webkit`) and `edge`, `chrome` (the browser
installed on the machine), e.g. `BROWSERS=chromium,firefox,webkit`.

## Running tests

| What                     | Command                                              |
| ------------------------ | ---------------------------------------------------- |
| Everything               | `npm test`                                           |
| UI tests / API tests     | `npm run test:e2e` / `npm run test:api`              |
| One browser              | `npx playwright test --project firefox`              |
| One file                 | `npx playwright test tests/e2e/example.spec.ts`      |
| One test by title        | `npx playwright test --grep "added to the cart"`     |
| Tests tagged `@smoke`    | `npm run test:smoke`                                 |
| UI mode / debugger       | `npm run test:ui` / `npm run test:debug`             |
| Lint, format, type-check | `npm run lint`, `npm run format`, `npx tsc --noEmit` |

Everything a run produces lands in `reports/` (gitignored): the Allure report
(`reports/allure-report/index.html`), traces, videos, screenshots and logs.

## Project structure

```
├── playwright.config.ts    Browsers, timeouts, reporters, projects
├── global-setup.ts         Validates .env, clears old results
├── global-teardown.ts      Builds and opens the Allure report (local runs)
├── src
│   ├── config/env.ts       Reads .env
│   ├── fixtures/           ui-fixtures and api-fixtures: what a spec imports
│   ├── pages/              Page objects (base.page.ts is the base class)
│   ├── api/                API objects (base.api.ts is the base class)
│   ├── flows/              Sequences shared by several tests
│   └── utils/              Waits, assertions, logger, @step, test data
└── tests
    ├── auth.setup.ts       Signs in once per run
    ├── e2e/                UI specs
    └── api/                API specs
```

## Adding a UI test

A page object in `src/pages/` — locators as fields, actions through the `safe*`
helpers, checks in `verify...()` methods:

```ts
export class CartPage extends BasePage {
  private readonly heading = this.byExactText("Your Cart");
  private readonly checkoutButton = this.byRole("button", "Checkout");

  @step("Open Cart")
  async open(): Promise<void> {
    await this.navigate("/cart.html");
  }

  @step("Start Checkout")
  async startCheckout(): Promise<void> {
    await this.safeClick(this.checkoutButton);
  }

  @step("Verify Cart Loaded")
  async verifyLoaded(): Promise<void> {
    await this.assert.visible(this.heading, 20, "The cart should open");
  }
}
```

Register it as a fixture in `src/fixtures/ui-fixtures.ts`. Its type goes into
`UiFixtures`:

```ts
cartPage: async ({ page }, use) => {
  await use(new CartPage(page));
},
```

A spec in `tests/e2e/` — only page object calls:

```ts
import { test } from "../../src/fixtures/ui-fixtures";

test("The cart opens", async ({ cartPage }) => {
  await cartPage.open();
  await cartPage.verifyLoaded();
});
```

Full example: `src/pages/inventory.page.ts` and `tests/e2e/example.spec.ts`.

## Adding an API test

An API object in `src/api/` — one class per resource. A request method stores
the response; the `verify...()` methods check the response sent last:

```ts
export class UsersApi extends BaseApi {
  @step("Get User")
  async getUser(id: number): Promise<void> {
    this.remember(await this.api.get<User>(`/users/${id}`));
  }

  @step("Verify User")
  async verifyUser(expected: Partial<User>): Promise<void> {
    expect(this.last<User>().data).toMatchObject(expected);
  }
}
```

Register it as a fixture in `src/fixtures/api-fixtures.ts`. It builds on the
`api` fixture. Its type goes into `ApiFixtures`:

```ts
usersApi: async ({ api }, use) => {
  await use(new UsersApi(api));
},
```

A spec in `tests/api/`:

```ts
import { test } from "../../src/fixtures/api-fixtures";

test("GET - A user is read by its id", async ({ usersApi }) => {
  await usersApi.getUser(1);
  await usersApi.verifyStatus(200);
  await usersApi.verifyUser({ id: 1 });
});
```

Full example with all five HTTP methods: `src/api/posts.api.ts` and
`tests/api/posts.spec.ts`.

## Conventions

- **Locators** are `private readonly` fields of the page object; prefer role
  and visible text (`byRole`, `byExactText`) over CSS.
- **Actions** use the `safe*` helpers, **waits** use `this.wait.*` — no fixed
  sleeps.
- **Assertions** live in page / API objects (`verify...()`), never in specs.
- **`@step("...")`** on every public page / API / flow method, so it appears in
  the report.
- **Test data**: `uniqueName("Order")` gives `Order-20261008-122437`, so
  repeated runs never collide. Share values between pages with `ctx().set()` /
  `ctx().get()`.
- Every page object and API object gets a fixture. A spec never calls
  `new <Page>(page)` or `new <Api>(api)`.

## Making it yours

1. Set `BASE_URL` (and `API_BASE_URL`) in `.env`.
2. Rewrite `src/pages/login.page.ts` for your app's sign-in screen — or leave
   `TEST_USERNAME` empty if there is none, and the sign-in step is skipped.
3. Delete the examples: `src/pages/inventory.page.ts`,
   `tests/e2e/example.spec.ts`, `src/api/posts.api.ts`, `tests/api/posts.spec.ts`.
   Remove the `inventoryPage` fixture from `src/fixtures/ui-fixtures.ts` and the
   `postsApi` fixture from `src/fixtures/api-fixtures.ts`, with their imports and
   types.
4. Does your API need a token? Add it to `extraHTTPHeaders` in
   `ApiHelper.create()` (`src/utils/api-helper.ts`).

## Troubleshooting

- **"Allure report not generated"** after a run: Java is missing. The tests ran;
  install Java to get the report.
- **API tests fail with `self-signed certificate in certificate chain`**: a
  proxy inspects HTTPS (typical on a company network) and Node does not trust
  its certificate. Add `NODE_OPTIONS=--use-system-ca` to `.env`.
