/**
 * Returns a sortable timestamp suffix for generated test data.
 * Second-level resolution: a CI retry re-runs the test within seconds, so a
 * coarser suffix would reproduce the previous value and fail on "already exists"
 * instead of on the real defect.
 * @returns Suffix as `YYYYMMDD-HHmmss` (runner clock — UTC on CI agents).
 */
export function uniqueSuffix(): string {
  const pad = (value: number): string => String(value).padStart(2, "0");
  const now = new Date();
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${date}-${time}`;
}

/**
 * Appends a unique suffix to a value, so repeated runs never collide on records
 * an earlier run left behind.
 * @param base - Readable base value (e.g. "US Dollar").
 * @returns Base plus suffix (e.g. "US Dollar-20261008-122437").
 */
export function uniqueName(base: string): string {
  return `${base}-${uniqueSuffix()}`;
}

const CODE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Returns a random code for a field too short to take a timestamp.
 *
 * Random is not guaranteed unique: three characters give 46,656 codes, so the
 * caller should confirm the code is unused before relying on it.
 * @param length - Number of characters (default 3).
 * @returns An upper-case alphanumeric code (e.g. "K7Q").
 */
export function uniqueCode(length = 3): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_CHARACTERS[Math.floor(Math.random() * CODE_CHARACTERS.length)];
  }
  return code;
}

/**
 * Context keys describing the record the running test created. Page objects
 * share them through `ctx()`, so a screen that shows only a code and a screen
 * that shows only a name can talk about the same record without the spec
 * carrying generated data around.
 */
export const CREATED_RECORD = {
  code: "record.code",
  name: "record.name"
} as const;
