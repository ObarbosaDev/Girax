import { Pool } from "pg";
import { migrar } from "../migrar";

/**
 * Recria o banco de testes do zero e aplica as migrações.
 * Roda uma vez antes de todos os testes de integração.
 */
export default async function setup(): Promise<void> {
  const urlMigracao = process.env.DATABASE_MIGRATION_URL_TESTE;
  if (!urlMigracao) {
    throw new Error(
      "DATABASE_MIGRATION_URL_TESTE não definida. Copie .env.example para .env.local e inicie o banco com `docker compose up -d`.",
    );
  }

  // Trava de segurança: nunca apagar nada num banco que não seja de testes.
  const nomeBanco = new URL(urlMigracao).pathname.replace("/", "");
  if (!nomeBanco.endsWith("_teste")) {
    throw new Error(`Recusado: "${nomeBanco}" não parece um banco de testes (deve terminar em _teste).`);
  }

  const pool = new Pool({ connectionString: urlMigracao });
  try {
    await pool.query("drop schema if exists public cascade");
    await pool.query("drop schema if exists drizzle cascade");
    await pool.query("create schema public");
  } finally {
    await pool.end();
  }

  await migrar(urlMigracao);
}
