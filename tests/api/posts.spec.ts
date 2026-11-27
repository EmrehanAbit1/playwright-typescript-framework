import { test } from "../../src/fixtures/api-fixtures";
import { PostsApi } from "../../src/api/posts.api";
import { uniqueName } from "../../src/utils/test-data";

// EXAMPLE API tests against the public demo API, one per HTTP method: delete
// them, with src/api/posts.api.ts, once your own tests exist.

test("GET - A post is read by its id", { tag: "@api" }, async ({ api }) => {
  const posts = new PostsApi(api);

  await posts.getPost(1);
  await posts.verifyStatus(200);
  await posts.verifyPost({
    id: 1,
    userId: 1,
    title: "sunt aut facere repellat provident occaecati excepturi optio reprehenderit"
  });
});

test("POST - A post is created", { tag: "@api" }, async ({ api }) => {
  const posts = new PostsApi(api);
  const post = { userId: 1, title: uniqueName("My post"), body: "Created by the example test" };

  await posts.createPost(post);
  await posts.verifyStatus(201);
  await posts.verifyPost(post);
  await posts.verifyPostIdAssigned();
});

test("PUT - A post is replaced as a whole", { tag: "@api" }, async ({ api }) => {
  const posts = new PostsApi(api);
  const post = { userId: 1, title: uniqueName("Replaced post"), body: "Every field is sent" };

  await posts.replacePost(1, post);
  await posts.verifyStatus(200);
  await posts.verifyPost({ id: 1, ...post });
});

test("PATCH - Only the title of a post is changed", { tag: "@api" }, async ({ api }) => {
  const posts = new PostsApi(api);
  const title = uniqueName("Patched title");

  await posts.updatePostTitle(1, title);
  await posts.verifyStatus(200);
  await posts.verifyPost({ id: 1, userId: 1, title });
});

test("DELETE - A post is deleted", { tag: "@api" }, async ({ api }) => {
  const posts = new PostsApi(api);

  await posts.deletePost(1);
  await posts.verifyStatus(200);
  await posts.verifyEmptyBody();
});
