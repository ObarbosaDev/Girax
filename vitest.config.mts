import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Testes de integração precisam do banco e rodam à parte (npm run test:integracao).
    exclude: ["**/node_modules/**", "**/*.integ.test.ts"],
  },
});
