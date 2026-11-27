import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarBanco, type Banco } from "@/db";
import { criarAuth, type Auth } from "./index";

/**
 * Login por e-mail e senha sobre o PostgreSQL real (ADR 0004).
 * Prova que o mapeamento para as tabelas em português funciona de ponta a ponta.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SENHA = "uma-senha-bem-longa-123";

let app: { db: Banco; encerrar: () => Promise<void> };
let dono: Pool;
let auth: Auth;

const novoEmail = () => `usuario-${randomBytes(4).toString("hex")}@teste.dev`;

async function cadastrar(email = novoEmail(), senha = SENHA) {
  return auth.api.signUpEmail({ body: { email, password: senha, name: "Maria Teste" } });
}

/** Faz login e devolve o cabeçalho de cookie para reutilizar nas próximas chamadas. */
async function entrar(email: string, senha = SENHA) {
  const { headers, response } = await auth.api.signInEmail({
    body: { email, password: senha },
    returnHeaders: true,
  });
  const setCookie = headers.get("set-cookie") ?? "";
  const cookie = setCookie.split(";")[0];
  return { cookie, setCookie, response };
}

async function erroDe(promessa: Promise<unknown>): Promise<boolean> {
  try {
    await promessa;
    return false;
  } catch {
    return true;
  }
}

beforeAll(() => {
  app = criarBanco(process.env.DATABASE_URL_TESTE!);
  dono = new Pool({ connectionString: process.env.DATABASE_MIGRATION_URL_TESTE! });
  auth = criarAuth({
    db: app.db,
    segredo: "segredo-de-teste-com-mais-de-32-caracteres",
    urlBase: "http://localhost:3000",
    comNext: false,
  });
});

afterAll(async () => {
  await app.encerrar();
  await dono.end();
});

describe("cadastro", () => {
  it("cria o usuário com ID em UUID nas tabelas em português", async () => {
    const email = novoEmail();
    const { user } = await cadastrar(email);

    expect(user.id).toMatch(UUID);
    const r = await dono.query("select email, nome from usuarios where id = $1", [user.id]);
    expect(r.rows).toEqual([{ email, nome: "Maria Teste" }]);
  });

  it("guarda a senha só como hash", async () => {
    const { user } = await cadastrar();
    const r = await dono.query("select id_provedor, senha from contas where usuario_id = $1", [user.id]);

    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].id_provedor).toBe("credential");
    expect(r.rows[0].senha).toBeTruthy();
    expect(r.rows[0].senha).not.toContain(SENHA);
  });

  it("normaliza o e-mail para minúsculas", async () => {
    const base = novoEmail();
    const { user } = await cadastrar(base.toUpperCase());
    expect(user.email).toBe(base);
  });

  it("recusa senha menor que 10 caracteres", async () => {
    expect(await erroDe(cadastrar(novoEmail(), "curta123"))).toBe(true);
  });

  it("recusa e-mail já cadastrado", async () => {
    const email = novoEmail();
    await cadastrar(email);
    expect(await erroDe(cadastrar(email))).toBe(true);
  });

  it("cadastro não confirma e-mail ainda (ADR 0004)", async () => {
    const { user } = await cadastrar();
    expect(user.emailVerified).toBe(false);
  });
});

describe("login e sessão", () => {
  it("entra com a senha certa e recupera a sessão pelo cookie", async () => {
    const email = novoEmail();
    await cadastrar(email);
    const { cookie } = await entrar(email);

    const sessao = await auth.api.getSession({ headers: new Headers({ cookie }) });
    expect(sessao?.user.email).toBe(email);
    expect(sessao?.session.userId).toMatch(UUID);
  });

  it("recusa senha errada", async () => {
    const email = novoEmail();
    await cadastrar(email);
    expect(await erroDe(entrar(email, "senha-completamente-errada"))).toBe(true);
  });

  it("recusa e-mail que não existe", async () => {
    expect(await erroDe(entrar(novoEmail()))).toBe(true);
  });

  it("o cookie de sessão é httpOnly", async () => {
    const email = novoEmail();
    await cadastrar(email);
    const { setCookie } = await entrar(email);
    expect(setCookie.toLowerCase()).toContain("httponly");
  });

  it("a sessão dura cerca de 7 dias", async () => {
    const email = novoEmail();
    const { user } = await cadastrar(email);
    await entrar(email);

    const r = await dono.query(
      "select extract(epoch from (expira_em - criado_em)) as segundos from sessoes where usuario_id = $1 order by criado_em desc limit 1",
      [user.id],
    );
    const dias = Number(r.rows[0].segundos) / 86400;
    expect(dias).toBeGreaterThan(6.9);
    expect(dias).toBeLessThan(7.1);
  });

  it("sair encerra a sessão", async () => {
    const email = novoEmail();
    await cadastrar(email);
    const { cookie } = await entrar(email);
    const headers = new Headers({ cookie });

    await auth.api.signOut({ headers });
    expect(await auth.api.getSession({ headers })).toBeNull();
  });

  it("cookie inválido não abre sessão", async () => {
    const sessao = await auth.api.getSession({
      headers: new Headers({ cookie: "better-auth.session_token=falso.falso" }),
    });
    expect(sessao).toBeNull();
  });
});
