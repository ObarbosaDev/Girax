import { sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";
import * as schema from "./schema";

export type Banco = NodePgDatabase<typeof schema>;

/** Transação já configurada para uma unidade. */
export type TransacaoUnidade = Parameters<Parameters<Banco["transaction"]>[0]>[0];

const idUnidade = z.uuid();

/** Cria a conexão com o banco usando o papel limitado da aplicação. */
export function criarBanco(urlConexao: string): { db: Banco; encerrar: () => Promise<void> } {
  const pool = new Pool({ connectionString: urlConexao });
  return { db: drizzle(pool, { schema }), encerrar: () => pool.end() };
}

/**
 * Executa `fn` numa transação em que só os dados da unidade informada são visíveis (ADR 0002).
 * A unidade vale apenas dentro da transação e não vaza para outras consultas.
 * Todo acesso a dados de negócio deve passar por aqui.
 */
export async function comUnidade<T>(
  db: Banco,
  unidadeId: string,
  fn: (tx: TransacaoUnidade) => Promise<T>,
): Promise<T> {
  const id = idUnidade.parse(unidadeId);
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.unidade_id', ${id}, true)`);
    return fn(tx);
  });
}

export { schema };
