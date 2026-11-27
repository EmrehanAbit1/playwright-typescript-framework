import { expect } from "@playwright/test";
import { BaseApi } from "./base.api";
import { step } from "../utils/step";

export type Post = {
  id: number;
  userId: number;
  title: string;
  body: string;
};

export type NewPost = Omit<Post, "id">;

/**
 * EXAMPLE API object: the /posts resource of the public demo API that
 * .env.example points at (https://jsonplaceholder.typicode.com). It shows the
 * shape every API object follows — delete it together with
 * tests/api/posts.spec.ts once your own exist.
 *
 * The demo API only pretends to write: POST, PUT, PATCH and DELETE answer as if
 * they had worked, but nothing is stored, so the tests can run any number of
 * times and never need to clean up.
 */
export class PostsApi extends BaseApi {
  private readonly posts = "/posts";
  private readonly post = (id: number): string => `/posts/${id}`;

  /**
   * @param id - Post to read.
   */
  @step("Get Post")
  async getPost(id: number): Promise<void> {
    this.remember(await this.api.get<Post>(this.post(id)));
  }

  /**
   * @param post - Post to create; the API assigns the id.
   */
  @step("Create Post")
  async createPost(post: NewPost): Promise<void> {
    this.remember(await this.api.post<Post>(this.posts, { body: post }));
  }

  /**
   * PUT replaces the whole post, so every field is sent.
   * @param id - Post to replace.
   * @param post - Its new content.
   */
  @step("Replace Post")
  async replacePost(id: number, post: NewPost): Promise<void> {
    this.remember(await this.api.put<Post>(this.post(id), { body: { id, ...post } }));
  }

  /**
   * PATCH changes only the fields that are sent.
   * @param id - Post to change.
   * @param title - Its new title.
   */
  @step("Update Post Title")
  async updatePostTitle(id: number, title: string): Promise<void> {
    this.remember(await this.api.patch<Post>(this.post(id), { body: { title } }));
  }

  /**
   * @param id - Post to delete.
   */
  @step("Delete Post")
  async deletePost(id: number): Promise<void> {
    this.remember(await this.api.delete<Post>(this.post(id)));
  }

  /**
   * @param expected - Fields the returned post should carry; others are ignored.
   */
  @step("Verify Post")
  async verifyPost(expected: Partial<Post>): Promise<void> {
    expect(this.last<Post>().data, "Returned post").toMatchObject(expected);
  }

  @step("Verify Post Id Assigned")
  async verifyPostIdAssigned(): Promise<void> {
    expect(this.last<Post>().data?.id, "Id of the created post").toBeGreaterThan(0);
  }

  @step("Verify Empty Body")
  async verifyEmptyBody(): Promise<void> {
    expect(this.last<Post>().data, "Response body").toEqual({});
  }
}
