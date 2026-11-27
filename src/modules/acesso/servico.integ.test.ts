import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarBanco, type Banco } from "@/db";
import { usuarios } from "@/db/schema";
import { ErroAcesso, aceitarConvite, cadastrarOrganizacao, convidar, exigirMembro, papelNaUnidade, unidadesDoUsuario } from "./servico";

/** Serviço de acesso (RN-90 a RN-95) contra o PostgreSQL real, com o papel limitado da aplicação. */

let app: { db: Banco; encerrar: () => Promise<void> };
let dono: Pool;

async function usuario(nome: string): Promise<string> {
  const [u] = await app.db
    .insert(usuarios)
    .values({ nome, email: `${nome.toLowerCase()}-${randomBytes(4).toString("hex")}@teste.dev` })
    .returning();
  return u.id;
}

async function codigoDe(promessa: Promise<unknown>): Promise<string> {
  try {
    await promessa;
  } catch (erro) {
    return erro instanceof ErroAcesso ? erro.codigo : `inesperado: ${(erro as Error).message}`;
  }
  return "sem_erro";
}

beforeAll(() => {
  app = criarBanco(process.env.DATABASE_URL_TESTE!);
  dono = new Pool({ connectionString: process.env.DATABASE_MIGRATION_URL_TESTE! });
});

afterAll(async () => {
  await app.encerrar();
  await dono.end();
});

describe("cadastro e unidade ativa", () => {
  it("RN-90 · quem se cadastra vira dono da unidade criada", async () => {
    const u = await usuario("Maria");
    const unidadeId = await cadastrarOrganizacao(app.db, u, { organizacao: "Auto Vitória", unidade: "Matriz" });
    expect(await papelNaUnidade(app.db, u, unidadeId)).toBe("dono");
  });

  it("recusa nomes vazios ou só com espaços", async () => {
    const u = await usuario("Ana");
    expect(await codigoDe(cadastrarOrganizacao(app.db, u, { organizacao: "   ", unidade: "X" }))).toBe("dados_invalidos");
    expect(await codigoDe(cadastrarOrganizacao(app.db, u, { organizacao: "X", unidade: "" }))).toBe("dados_invalidos");
  });

  it("RN-94 · quem não é membro não passa em exigirMembro", async () => {
    const a = await usuario("A");
    const b = await usuario("B");
    const unidadeDeA = await cadastrarOrganizacao(app.db, a, { organizacao: "Org A", unidade: "U A" });

    expect(await codigoDe(exigirMembro(app.db, b, unidadeDeA))).toBe("sem_vinculo");
    expect(await exigirMembro(app.db, a, unidadeDeA)).toBe("dono");
  });

  it("RN-94 · um id de unidade inventado não dá acesso", async () => {
    const u = await usuario("C");
    expect(await codigoDe(exigirMembro(app.db, u, crypto.randomUUID()))).toBe("sem_vinculo");
  });

  it("lista só as unidades do próprio usuário, com o papel dele", async () => {
    const a = await usuario("A");
    const b = await usuario("B");
    const u1 = await cadastrarOrganizacao(app.db, a, { organizacao: "Org", unidade: "Zeta" });
    const u2 = await cadastrarOrganizacao(app.db, a, { organizacao: "Org", unidade: "Alfa" });
    await cadastrarOrganizacao(app.db, b, { organizacao: "Outra", unidade: "Alheia" });

    const lista = await unidadesDoUsuario(app.db, a);
    expect(lista.map((x) => x.nome)).toEqual(["Alfa", "Zeta"]);
    expect(lista.map((x) => x.unidadeId).sort()).toEqual([u1, u2].sort());
    expect(lista.every((x) => x.papel === "dono")).toBe(true);
  });
});

describe("convites (RN-92 e RN-93)", () => {
  it("o dono convida e o convidado entra com o papel combinado", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const { token } = await convidar(app.db, { usuarioId: d, unidadeId, email: "novo@teste.dev", papel: "consultor" });

    const convidado = await usuario("Novo");
    const r = await aceitarConvite(app.db, token, convidado);
    expect(r).toEqual({ unidadeId, papel: "consultor" });
    expect(await papelNaUnidade(app.db, convidado, unidadeId)).toBe("consultor");
  });

  it("o token devolvido não fica gravado no banco", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const { token } = await convidar(app.db, { usuarioId: d, unidadeId, email: "x@teste.dev", papel: "mecanico" });

    const linhas = await dono.query("select * from convites where unidade_id = $1", [unidadeId]);
    expect(JSON.stringify(linhas.rows)).not.toContain(token);
  });

  it("a expiração fica 7 dias à frente", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const agora = new Date("2026-11-27T12:00:00.000Z");
    const { expiraEm } = await convidar(app.db, { usuarioId: d, unidadeId, email: "x@teste.dev", papel: "mecanico", agora });
    expect(expiraEm.toISOString()).toBe("2026-12-04T12:00:00.000Z");
  });

  it("RN-92 · gerente convida consultor, mas não gerente nem dono", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const g = await usuario("Gerente");
    const { token } = await convidar(app.db, { usuarioId: d, unidadeId, email: "g@teste.dev", papel: "gerente" });
    await aceitarConvite(app.db, token, g);

    const base = { usuarioId: g, unidadeId, email: "y@teste.dev" } as const;
    expect(await codigoDe(convidar(app.db, { ...base, papel: "consultor" }))).toBe("sem_erro");
    expect(await codigoDe(convidar(app.db, { ...base, papel: "gerente" }))).toBe("sem_permissao");
    expect(await codigoDe(convidar(app.db, { ...base, papel: "dono" }))).toBe("sem_permissao");
  });

  it("RN-92 · consultor e mecânico não convidam", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    for (const papel of ["consultor", "mecanico"] as const) {
      const pessoa = await usuario(papel);
      const { token } = await convidar(app.db, { usuarioId: d, unidadeId, email: `${papel}@teste.dev`, papel });
      await aceitarConvite(app.db, token, pessoa);
      expect(
        await codigoDe(convidar(app.db, { usuarioId: pessoa, unidadeId, email: "z@teste.dev", papel: "mecanico" })),
      ).toBe("sem_permissao");
    }
  });

  it("quem não é membro não convida", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const estranho = await usuario("Estranho");
    expect(
      await codigoDe(convidar(app.db, { usuarioId: estranho, unidadeId, email: "a@teste.dev", papel: "mecanico" })),
    ).toBe("sem_vinculo");
  });

  it("recusa e-mail inválido e papel inexistente", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    expect(await codigoDe(convidar(app.db, { usuarioId: d, unidadeId, email: "não-é-email", papel: "mecanico" }))).toBe(
      "dados_invalidos",
    );
    expect(
      await codigoDe(convidar(app.db, { usuarioId: d, unidadeId, email: "a@teste.dev", papel: "chefe" as never })),
    ).toBe("dados_invalidos");
  });

  it("convite usado, expirado ou inventado devolve o mesmo erro", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });

    const usado = (await convidar(app.db, { usuarioId: d, unidadeId, email: "a@teste.dev", papel: "mecanico" })).token;
    await aceitarConvite(app.db, usado, await usuario("P1"));
    const expirado = (
      await convidar(app.db, {
        usuarioId: d,
        unidadeId,
        email: "b@teste.dev",
        papel: "mecanico",
        agora: new Date("2020-01-01T00:00:00.000Z"),
      })
    ).token;

    expect(await codigoDe(aceitarConvite(app.db, usado, await usuario("P2")))).toBe("convite_invalido");
    expect(await codigoDe(aceitarConvite(app.db, expirado, await usuario("P3")))).toBe("convite_invalido");
    expect(await codigoDe(aceitarConvite(app.db, "token-inventado", await usuario("P4")))).toBe("convite_invalido");
  });

  it("quem já é membro não aceita de novo", async () => {
    const d = await usuario("Dono");
    const unidadeId = await cadastrarOrganizacao(app.db, d, { organizacao: "Org", unidade: "U" });
    const { token } = await convidar(app.db, { usuarioId: d, unidadeId, email: "a@teste.dev", papel: "mecanico" });
    expect(await codigoDe(aceitarConvite(app.db, token, d))).toBe("ja_membro");
  });
});
