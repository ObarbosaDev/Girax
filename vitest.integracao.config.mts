import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Carrega .env.local quando existir. No CI as variáveis já vêm do ambiente.
try {
  process.loadEnvFile(".env.local");
} catch {
  // arquivo ausente: segue com o ambiente atual
}

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.integ.test.ts"],
    globalSetup: ["./src/db/testes/setup-global.ts"],
    // Os testes compartilham um banco: rodam um arquivo por vez.
    fileParallelism: false,
    testTimeout: 15_000,
  },
});
