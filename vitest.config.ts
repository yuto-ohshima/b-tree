import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@dop-with-ddd": fileURLToPath(
        new URL("./src/dop-with-ddd", import.meta.url),
      ),
      "@oop": fileURLToPath(new URL("./src/oop", import.meta.url)),
      "@util": fileURLToPath(new URL("./src/util", import.meta.url)),
    },
  },
});
