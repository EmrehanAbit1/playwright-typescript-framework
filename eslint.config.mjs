import tseslint from "typescript-eslint";
import playwright from "eslint-plugin-playwright";
import prettierPlugin from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";

export default [
  // Ignore generated folders
  {
    ignores: ["node_modules/**", "playwright-report/**", "test-results/**", "reports/**"]
  },

  // TypeScript recommended rules (flat config)
  ...tseslint.configs.recommended,

  // Playwright recommended rules
  {
    ...playwright.configs["flat/recommended"]
  },

  // Prettier integration
  prettierConfig,

  // Project-specific rules
  {
    files: ["**/*.ts"],
    plugins: {
      prettier: prettierPlugin
    },
    rules: {
      "prettier/prettier": "error",
      "playwright/expect-expect": "off",
      "playwright/no-focused-test": "error",
      "playwright/no-skipped-test": "warn",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
    }
  }
];
