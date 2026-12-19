import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@cli": fileURLToPath(new URL("./src/cli", import.meta.url)),
      "@dop": fileURLToPath(new URL("./src/dop", import.meta.url)),
      "@oop": fileURLToPath(new URL("./src/oop", import.meta.url)),
      "@util": fileURLToPath(new URL("./src/util", import.meta.url)),
    },
  },
});
