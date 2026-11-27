export type CtxKey = string;

export interface TestContext {
  get<T>(key: CtxKey): T;
  getOrNull<T>(key: CtxKey): T | null;
  set<T>(key: CtxKey, value: T): void;
  has(key: CtxKey): boolean;
  clear(): void;
}

export class InMemoryTestContext implements TestContext {
  private readonly map = new Map<CtxKey, unknown>();

  get<T>(key: CtxKey): T {
    if (!this.map.has(key)) throw new Error(`TestContext key not found: ${key}`);
    return this.map.get(key) as T;
  }

  getOrNull<T>(key: CtxKey): T | null {
    return this.map.has(key) ? (this.map.get(key) as T) : null;
  }

  set<T>(key: CtxKey, value: T): void {
    this.map.set(key, value);
  }

  has(key: CtxKey): boolean {
    return this.map.has(key);
  }

  clear(): void {
    this.map.clear();
  }
}
