import { describe, expect, it } from "vitest";
import { lerAmbiente } from "./index";

const valido = {
  DATABASE_URL: "postgres://girax_app:senha@localhost:5433/girax",
  BETTER_AUTH_SECRET: "s".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
};

describe("lerAmbiente", () => {
  it("aceita a configuração mínima válida", () => {
    const env = lerAmbiente(valido);
    expect(env.DATABASE_URL).toBe(valido.DATABASE_URL);
  });

  it("aceita o esquema postgresql", () => {
    const env = lerAmbiente({ ...valido, DATABASE_URL: "postgresql://u:s@host:5432/db" });
    expect(env.DATABASE_URL).toContain("postgresql://");
  });

  it("a URL de migração é opcional", () => {
    expect(lerAmbiente(valido).DATABASE_MIGRATION_URL).toBeUndefined();
  });

  it("lê a URL de migração quando informada", () => {
    const url = "postgres://girax:senha@localhost:5433/girax";
    expect(lerAmbiente({ ...valido, DATABASE_MIGRATION_URL: url }).DATABASE_MIGRATION_URL).toBe(url);
  });

  it("falha quando DATABASE_URL está ausente e cita a variável", () => {
    expect(() => lerAmbiente({})).toThrow(/DATABASE_URL/);
  });

  it("falha quando DATABASE_URL não é uma URL de Postgres", () => {
    expect(() => lerAmbiente({ ...valido, DATABASE_URL: "mysql://u:s@host/db" })).toThrow(/DATABASE_URL/);
    expect(() => lerAmbiente({ ...valido, DATABASE_URL: "não é url" })).toThrow(/DATABASE_URL/);
  });

  it("falha quando o segredo de autenticação está ausente", () => {
    const semSegredo = Object.fromEntries(
      Object.entries(valido).filter(([chave]) => chave !== "BETTER_AUTH_SECRET"),
    );
    expect(() => lerAmbiente(semSegredo)).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("recusa segredo vazio, como no .env.example", () => {
    expect(() => lerAmbiente({ ...valido, BETTER_AUTH_SECRET: "" })).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("recusa segredo de autenticação curto demais", () => {
    expect(() => lerAmbiente({ ...valido, BETTER_AUTH_SECRET: "curto" })).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("falha quando a URL pública do app é inválida", () => {
    expect(() => lerAmbiente({ ...valido, BETTER_AUTH_URL: "localhost" })).toThrow(/BETTER_AUTH_URL/);
  });

  it("não vaza o segredo de autenticação na mensagem de erro", () => {
    try {
      lerAmbiente({ ...valido, BETTER_AUTH_SECRET: "muito-curto-e-secreto", DATABASE_URL: "x" });
      expect.unreachable("deveria ter falhado");
    } catch (erro) {
      expect((erro as Error).message).not.toContain("muito-curto-e-secreto");
    }
  });

  it("não vaza o valor da senha na mensagem de erro", () => {
    try {
      lerAmbiente({ DATABASE_URL: "mysql://usuario:SENHA_SECRETA@host/db" });
      expect.unreachable("deveria ter falhado");
    } catch (erro) {
      expect((erro as Error).message).not.toContain("SENHA_SECRETA");
    }
  });
});
