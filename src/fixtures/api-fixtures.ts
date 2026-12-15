import { test as baseTest, expect } from "./test-fixtures";
import { ApiHelper } from "../utils/api-helper";
import { PostsApi } from "../api/posts.api";

type ApiFixtures = {
  api: ApiHelper;
  postsApi: PostsApi;
};

export const test = baseTest.extend<ApiFixtures>({
  // An HTTP client on API_BASE_URL, opened for the test and closed after it.
  api: async ({}, use) => {
    const api = await ApiHelper.create();
    await use(api);
    await api.dispose();
  },

  postsApi: async ({ api }, use) => {
    await use(new PostsApi(api));
  }
});

export { expect };
