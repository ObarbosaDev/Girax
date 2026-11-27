import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { comUnidade, criarBanco, type Banco } from "./index";
import { clientes, organizacoes, unidades, veiculos } from "./schema";

/**
 * Prova do ADR 0002: uma unidade nunca enxerga nem altera dados de outra.
 * Roda contra um PostgreSQL real, conectado com o papel limitado da aplicação.
 */

let app: { db: Banco; encerrar: () => Promise<void> };
let dono: Pool;
let unidadeA: string;
let unidadeB: string;
let clienteA: string;
let clienteB: string;

beforeAll(async () => {
  app = criarBanco(process.env.DATABASE_URL_TESTE!);
  dono = new Pool({ connectionString: process.env.DATABASE_MIGRATION_URL_TESTE! });

  // Organização e unidades são criadas pelo dono do banco (a aplicação só lê esses dados).
  const donoDb = drizzle(dono);
  const [org] = await donoDb.insert(organizacoes).values({ nome: "Grupo de Teste" }).returning();
  const [a, b] = await donoDb
    .insert(unidades)
    .values([
      { organizacaoId: org.id, nome: "Oficina A" },
      { organizacaoId: org.id, nome: "Oficina B" },
    ])
    .returning();
  unidadeA = a.id;
  unidadeB = b.id;

  // Dados de negócio são criados pela própria aplicação, já dentro do contexto de cada unidade.
  [{ id: clienteA }] = await comUnidade(app.db, unidadeA, (tx) =>
    tx.insert(clientes).values({ unidadeId: unidadeA, nome: "Cliente da A" }).returning(),
  );
  [{ id: clienteB }] = await comUnidade(app.db, unidadeB, (tx) =>
    tx.insert(clientes).values({ unidadeId: unidadeB, nome: "Cliente da B" }).returning(),
  );
  await comUnidade(app.db, unidadeA, (tx) =>
    tx.insert(veiculos).values({ unidadeId: unidadeA, clienteId: clienteA, placa: "ABC1D23" }),
  );
  await comUnidade(app.db, unidadeB, (tx) =>
    tx.insert(veiculos).values({ unidadeId: unidadeB, clienteId: clienteB, placa: "XYZ9K87" }),
  );
});

afterAll(async () => {
  await app.encerrar();
  await dono.end();
});

describe("isolamento entre unidades (ADR 0002)", () => {
  it("a unidade A enxerga só os próprios clientes", async () => {
    const linhas = await comUnidade(app.db, unidadeA, (tx) => tx.select().from(clientes));
    expect(linhas.map((c) => c.nome)).toEqual(["Cliente da A"]);
  });

  it("a unidade B enxerga só os próprios clientes", async () => {
    const linhas = await comUnidade(app.db, unidadeB, (tx) => tx.select().from(clientes));
    expect(linhas.map((c) => c.nome)).toEqual(["Cliente da B"]);
  });

  it("a unidade A enxerga só os próprios veículos", async () => {
    const linhas = await comUnidade(app.db, unidadeA, (tx) => tx.select().from(veiculos));
    expect(linhas.map((v) => v.placa)).toEqual(["ABC1D23"]);
  });

  it("sem unidade informada, nenhuma linha é visível (falha fechada)", async () => {
    expect(await app.db.select().from(clientes)).toHaveLength(0);
    expect(await app.db.select().from(veiculos)).toHaveLength(0);
  });

  it("a unidade não vaza para consultas fora da transação", async () => {
    await comUnidade(app.db, unidadeA, (tx) => tx.select().from(clientes));
    expect(await app.db.select().from(clientes)).toHaveLength(0);
  });

  it("não deixa a unidade A gravar um cliente em nome da B", async () => {
    await expect(
      comUnidade(app.db, unidadeA, (tx) =>
        tx.insert(clientes).values({ unidadeId: unidadeB, nome: "Intruso" }),
      ),
    ).rejects.toThrow();
  });

  it("não deixa a unidade A alterar dados da B", async () => {
    const alterados = await comUnidade(app.db, unidadeA, (tx) =>
      tx.update(clientes).set({ nome: "Invadido" }).where(sql`${clientes.id} = ${clienteB}`).returning(),
    );
    expect(alterados).toHaveLength(0);

    const linhas = await comUnidade(app.db, unidadeB, (tx) => tx.select().from(clientes));
    expect(linhas[0].nome).toBe("Cliente da B");
  });

  it("não deixa a unidade A apagar dados da B", async () => {
    const apagados = await comUnidade(app.db, unidadeA, (tx) =>
      tx.delete(clientes).where(sql`${clientes.id} = ${clienteB}`).returning(),
    );
    expect(apagados).toHaveLength(0);
  });

  it("recusa um identificador de unidade inválido", async () => {
    await expect(comUnidade(app.db, "não-é-uuid", async () => 1)).rejects.toThrow();
  });
});

describe("integridade entre unidades", () => {
  it("um veículo não pode apontar para cliente de outra unidade", async () => {
    await expect(
      comUnidade(app.db, unidadeA, (tx) =>
        tx.insert(veiculos).values({ unidadeId: unidadeA, clienteId: clienteB, placa: "QWE4R56" }),
      ),
    ).rejects.toThrow();
  });

  it("a mesma placa pode existir em unidades diferentes", async () => {
    await comUnidade(app.db, unidadeA, (tx) =>
      tx.insert(veiculos).values({ unidadeId: unidadeA, placa: "SAM1E00" }),
    );
    await expect(
      comUnidade(app.db, unidadeB, (tx) =>
        tx.insert(veiculos).values({ unidadeId: unidadeB, placa: "SAM1E00" }),
      ),
    ).resolves.toBeDefined();
  });

  it("a mesma placa não se repete dentro da unidade", async () => {
    await expect(
      comUnidade(app.db, unidadeA, (tx) =>
        tx.insert(veiculos).values({ unidadeId: unidadeA, placa: "ABC1D23" }),
      ),
    ).rejects.toThrow();
  });

  it("recusa placa fora do formato (RN-60)", async () => {
    await expect(
      comUnidade(app.db, unidadeA, (tx) =>
        tx.insert(veiculos).values({ unidadeId: unidadeA, placa: "abc-1234" }),
      ),
    ).rejects.toThrow();
  });

  it("recusa quilometragem negativa", async () => {
    await expect(
      comUnidade(app.db, unidadeA, (tx) =>
        tx.insert(veiculos).values({ unidadeId: unidadeA, placa: "KMN0E01", kmAtual: -1 }),
      ),
    ).rejects.toThrow();
  });
});

describe("privilégios do papel da aplicação", () => {
  it("não é superusuário e não ignora o RLS", async () => {
    const r = await dono.query(
      "select rolsuper, rolbypassrls from pg_roles where rolname = 'girax_app'",
    );
    expect(r.rows[0]).toEqual({ rolsuper: false, rolbypassrls: false });
  });

  it("não consegue criar unidades por conta própria", async () => {
    await expect(
      app.db.insert(unidades).values({ organizacaoId: crypto.randomUUID(), nome: "Falsa" }),
    ).rejects.toThrow();
  });
});
