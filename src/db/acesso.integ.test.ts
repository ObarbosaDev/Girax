import { createHash, randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { comUnidade, criarBanco, type Banco } from "./index";
import { convites, membros, organizacoes, unidades, usuarios } from "./schema";

/**
 * Cadastro, convites e funções seguras (ADR 0004, RN-90 a RN-95).
 * Roda contra um PostgreSQL real, conectado com o papel limitado da aplicação.
 */

let app: { db: Banco; encerrar: () => Promise<void> };
let dono: Pool;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const novoToken = () => randomBytes(32).toString("base64url");

/** Junta a mensagem do erro e a da causa, onde o PostgreSQL deixa o texto. */
async function erroDe(promessa: Promise<unknown>): Promise<string> {
  try {
    await promessa;
  } catch (erro) {
    const e = erro as Error & { cause?: Error };
    return `${e.message} ${e.cause?.message ?? ""}`;
  }
  return "";
}

async function criarUsuario(nome: string): Promise<string> {
  const [u] = await app.db
    .insert(usuarios)
    .values({ nome, email: `${nome.toLowerCase()}-${randomBytes(4).toString("hex")}@teste.dev` })
    .returning();
  return u.id;
}

async function cadastrar(usuarioId: string, organizacao = "Org", unidade = "Unidade"): Promise<string> {
  const r = await app.db.execute<{ cadastrar_organizacao: string }>(
    sql`select cadastrar_organizacao(${usuarioId}::uuid, ${organizacao}, ${unidade})`,
  );
  return r.rows[0].cadastrar_organizacao;
}

async function criarConvite(
  unidadeId: string,
  criadoPor: string,
  opcoes: { papel?: "gerente" | "consultor" | "mecanico"; expiraEm?: Date } = {},
): Promise<string> {
  const token = novoToken();
  await comUnidade(app.db, unidadeId, (tx) =>
    tx.insert(convites).values({
      unidadeId,
      email: "convidado@teste.dev",
      papel: opcoes.papel ?? "consultor",
      tokenHash: hash(token),
      expiraEm: opcoes.expiraEm ?? new Date(Date.now() + 7 * 24 * 3600 * 1000),
      criadoPor,
    }),
  );
  return token;
}

async function aceitar(token: string, usuarioId: string) {
  const r = await app.db.execute<{ r_unidade: string; r_papel: string }>(
    sql`select * from aceitar_convite(${hash(token)}, ${usuarioId}::uuid)`,
  );
  return r.rows[0];
}

beforeAll(() => {
  app = criarBanco(process.env.DATABASE_URL_TESTE!);
  dono = new Pool({ connectionString: process.env.DATABASE_MIGRATION_URL_TESTE! });
});

afterAll(async () => {
  await app.encerrar();
  await dono.end();
});

describe("cadastro (RN-90)", () => {
  it("cria organização, unidade e deixa o usuário como dono", async () => {
    const usuario = await criarUsuario("Maria");
    const unidadeId = await cadastrar(usuario, "Auto Center Vitória", "Matriz");

    const r = await dono.query(
      `select m.papel, u.nome as unidade, o.nome as organizacao
         from membros m
         join unidades u on u.id = m.unidade_id
         join organizacoes o on o.id = u.organizacao_id
        where m.usuario_id = $1 and m.unidade_id = $2`,
      [usuario, unidadeId],
    );
    expect(r.rows).toEqual([{ papel: "dono", unidade: "Matriz", organizacao: "Auto Center Vitória" }]);
  });

  it("usa os padrões de moeda e idioma da unidade", async () => {
    const usuario = await criarUsuario("Joao");
    const unidadeId = await cadastrar(usuario);
    const r = await dono.query("select moeda, idioma from unidades where id = $1", [unidadeId]);
    expect(r.rows[0]).toEqual({ moeda: "BRL", idioma: "pt-BR" });
  });

  it("recusa nome de organização ou de unidade vazio", async () => {
    const usuario = await criarUsuario("Ana");
    expect(await erroDe(cadastrar(usuario, "  ", "Unidade"))).toContain("nome_obrigatorio");
    expect(await erroDe(cadastrar(usuario, "Org", ""))).toContain("nome_obrigatorio");
  });

  it("não deixa nada pela metade quando falha", async () => {
    const antes = await dono.query("select count(*)::int as n from organizacoes");
    await erroDe(cadastrar(crypto.randomUUID(), "Org Fantasma", "Unidade"));
    const depois = await dono.query("select count(*)::int as n from organizacoes");
    expect(depois.rows[0].n).toBe(antes.rows[0].n);
  });
});

describe("a aplicação não grava vínculos por conta própria", () => {
  it("não consegue inserir em membros diretamente", async () => {
    const usuario = await criarUsuario("Pedro");
    const unidadeId = await cadastrar(usuario);
    const intruso = await criarUsuario("Intruso");
    const erro = await erroDe(
      app.db.insert(membros).values({ usuarioId: intruso, unidadeId, papel: "dono" }) as unknown as Promise<unknown>,
    );
    expect(erro).toMatch(/permission denied|permiss/i);
  });

  it("não consegue inserir em organizacoes nem em unidades", async () => {
    const [org] = await drizzle(dono).insert(organizacoes).values({ nome: "Base" }).returning();
    expect(await erroDe(app.db.insert(organizacoes).values({ nome: "X" }) as unknown as Promise<unknown>)).toMatch(
      /permission denied|permiss/i,
    );
    expect(
      await erroDe(app.db.insert(unidades).values({ organizacaoId: org.id, nome: "X" }) as unknown as Promise<unknown>),
    ).toMatch(/permission denied|permiss/i);
  });

  it("não consegue executar as funções sem ser o papel da aplicação", async () => {
    const r = await dono.query(
      "select has_function_privilege('public', 'aceitar_convite(text, uuid)', 'execute') as publico",
    );
    expect(r.rows[0].publico).toBe(false);
  });
});

describe("convites (RN-92 e RN-93)", () => {
  it("aceita um convite válido e cria o vínculo com o papel do convite", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId, { papel: "mecanico" });
    const convidado = await criarUsuario("Convidado");

    const r = await aceitar(token, convidado);
    expect(r).toEqual({ r_unidade: unidadeId, r_papel: "mecanico" });

    const vinculo = await dono.query("select papel from membros where usuario_id = $1 and unidade_id = $2", [
      convidado,
      unidadeId,
    ]);
    expect(vinculo.rows).toEqual([{ papel: "mecanico" }]);
  });

  it("o convite vale uma única vez", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId);

    await aceitar(token, await criarUsuario("Primeiro"));
    expect(await erroDe(aceitar(token, await criarUsuario("Segundo")))).toContain("convite_invalido");
  });

  it("recusa convite expirado", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId, { expiraEm: new Date(Date.now() - 1000) });

    expect(await erroDe(aceitar(token, await criarUsuario("Atrasado")))).toContain("convite_invalido");
  });

  it("recusa token que não existe, com a mesma mensagem", async () => {
    const erro = await erroDe(aceitar(novoToken(), await criarUsuario("Qualquer")));
    expect(erro).toContain("convite_invalido");
  });

  it("não cria vínculo duplicado para quem já é membro", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId);

    expect(await erroDe(aceitar(token, donoId))).toContain("ja_membro");
  });

  it("um convite recusado não é consumido", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId);

    await erroDe(aceitar(token, donoId));
    await expect(aceitar(token, await criarUsuario("Legitimo"))).resolves.toBeDefined();
  });

  it("guarda só o hash do token", async () => {
    const donoId = await criarUsuario("Dono");
    const unidadeId = await cadastrar(donoId);
    const token = await criarConvite(unidadeId, donoId);

    const r = await dono.query("select token_hash from convites where unidade_id = $1", [unidadeId]);
    expect(r.rows[0].token_hash).toBe(hash(token));
    expect(JSON.stringify(r.rows)).not.toContain(token);
  });

  it("uma unidade não enxerga os convites de outra (RLS)", async () => {
    const dono1 = await criarUsuario("Dono1");
    const unidade1 = await cadastrar(dono1);
    const dono2 = await criarUsuario("Dono2");
    const unidade2 = await cadastrar(dono2);
    await criarConvite(unidade1, dono1);

    const naOutra = await comUnidade(app.db, unidade2, (tx) => tx.select().from(convites));
    expect(naOutra).toHaveLength(0);
    const naPropria = await comUnidade(app.db, unidade1, (tx) => tx.select().from(convites));
    expect(naPropria).toHaveLength(1);
  });
});
