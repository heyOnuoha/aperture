import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

/** Pure-logic unit tests for `lib/`. The `@` alias mirrors tsconfig paths. */
export default defineConfig({
  resolve: {
    alias: { "@": resolve(__dirname, ".") },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
