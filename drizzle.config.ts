import { defineConfig } from "drizzle-kit";

// Carrega .env.local quando existir. Em CI e produção as variáveis já vêm do ambiente.
try {
  process.loadEnvFile(".env.local");
} catch {
  // arquivo ausente: segue com o ambiente atual
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_MIGRATION_URL ?? "",
  },
  strict: true,
  verbose: true,
});
