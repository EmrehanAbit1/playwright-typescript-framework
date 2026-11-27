import type { TestContext } from "./test-context";

let _current: TestContext | null = null;

export function activateContext(context: TestContext): void {
  _current = context;
}

export function deactivateContext(): void {
  _current = null;
}

export function ctx(): TestContext {
  if (!_current) {
    throw new Error("ctx() called outside of a test context. Ensure ctx fixture is active.");
  }
  return _current;
}
