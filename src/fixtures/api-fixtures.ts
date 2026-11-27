import { test as baseTest, expect } from "./test-fixtures";
import { ApiHelper } from "../utils/api-helper";

type ApiFixtures = {
  api: ApiHelper;
};

export const test = baseTest.extend<ApiFixtures>({
  // An HTTP client on API_BASE_URL, opened for the test and closed after it.
  api: async ({}, use) => {
    const api = await ApiHelper.create();
    await use(api);
    await api.dispose();
  }
});

export { expect };
