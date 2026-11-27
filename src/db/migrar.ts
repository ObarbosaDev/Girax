import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

/**
 * Aplica as migrações pendentes. Use a conexão do dono do banco (DATABASE_MIGRATION_URL).
 * Usada pelos testes de integração. No dia a dia, use `npm run db:migrar`.
 */
export async function migrar(urlMigracao: string): Promise<void> {
  const pool = new Pool({ connectionString: urlMigracao });
  try {
    await migrate(drizzle(pool), {
      migrationsFolder: path.resolve(process.cwd(), "src/db/migrations"),
    });
  } finally {
    await pool.end();
  }
}
