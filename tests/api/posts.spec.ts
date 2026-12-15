import { test } from "../../src/fixtures/api-fixtures";
import { uniqueName } from "../../src/utils/test-data";

// EXAMPLE API tests against the public demo API, one per HTTP method: delete
// them, with src/api/posts.api.ts, once your own tests exist.

test("GET - A post is read by its id", { tag: "@api" }, async ({ postsApi }) => {
  await postsApi.getPost(1);
  await postsApi.verifyStatus(200);
  await postsApi.verifyPost({
    id: 1,
    userId: 1,
    title: "sunt aut facere repellat provident occaecati excepturi optio reprehenderit"
  });
});

test("POST - A post is created", { tag: "@api" }, async ({ postsApi }) => {
  const post = { userId: 1, title: uniqueName("My post"), body: "Created by the example test" };

  await postsApi.createPost(post);
  await postsApi.verifyStatus(201);
  await postsApi.verifyPost(post);
  await postsApi.verifyPostIdAssigned();
});

test("PUT - A post is replaced as a whole", { tag: "@api" }, async ({ postsApi }) => {
  const post = { userId: 1, title: uniqueName("Replaced post"), body: "Every field is sent" };

  await postsApi.replacePost(1, post);
  await postsApi.verifyStatus(200);
  await postsApi.verifyPost({ id: 1, ...post });
});

test("PATCH - Only the title of a post is changed", { tag: "@api" }, async ({ postsApi }) => {
  const title = uniqueName("Patched title");

  await postsApi.updatePostTitle(1, title);
  await postsApi.verifyStatus(200);
  await postsApi.verifyPost({ id: 1, userId: 1, title });
});

test("DELETE - A post is deleted", { tag: "@api" }, async ({ postsApi }) => {
  await postsApi.deletePost(1);
  await postsApi.verifyStatus(200);
  await postsApi.verifyEmptyBody();
});
