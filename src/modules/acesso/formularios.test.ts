import { describe, expect, it } from "vitest";
import { errosDoFormulario, esquemaCadastro, esquemaComecar, esquemaEntrar } from "./formularios";

const SENHA_OK = "uma-senha-bem-longa";

describe("esquemaEntrar", () => {
  it("aceita e-mail e senha", () => {
    const r = esquemaEntrar.safeParse({ email: "Maria@Oficina.com ", senha: "x" });
    expect(r.success && r.data.email).toBe("maria@oficina.com");
  });

  it("recusa e-mail inválido e senha vazia, com mensagem em português", () => {
    const r = esquemaEntrar.safeParse({ email: "isso-nao-e-email", senha: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const erros = errosDoFormulario(r.error);
      expect(erros.email).toBe("Informe um e-mail válido.");
      expect(erros.senha).toBe("Informe a senha.");
    }
  });
});

describe("esquemaCadastro", () => {
  const base = { nome: "Maria Souza", email: "maria@oficina.com", senha: SENHA_OK };

  it("aceita dados válidos e limpa os espaços", () => {
    const r = esquemaCadastro.safeParse({ ...base, nome: "  Maria Souza  " });
    expect(r.success && r.data.nome).toBe("Maria Souza");
  });

  it("exige senha de 10 caracteres ou mais (ADR 0004)", () => {
    const r = esquemaCadastro.safeParse({ ...base, senha: "curta123" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(errosDoFormulario(r.error).senha).toBe("A senha precisa ter pelo menos 10 caracteres.");
    }
  });

  it("aceita senha de exatamente 10 caracteres", () => {
    expect(esquemaCadastro.safeParse({ ...base, senha: "1234567890" }).success).toBe(true);
  });

  it("recusa senha acima de 128 caracteres", () => {
    expect(esquemaCadastro.safeParse({ ...base, senha: "a".repeat(129) }).success).toBe(false);
  });

  it("recusa nome curto demais ou só com espaços", () => {
    expect(esquemaCadastro.safeParse({ ...base, nome: "M" }).success).toBe(false);
    expect(esquemaCadastro.safeParse({ ...base, nome: "     " }).success).toBe(false);
  });

  it("devolve um erro por campo", () => {
    const r = esquemaCadastro.safeParse({ nome: "", email: "x", senha: "1" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(Object.keys(errosDoFormulario(r.error)).sort()).toEqual(["email", "nome", "senha"]);
    }
  });
});

describe("esquemaComecar", () => {
  it("aceita os nomes da oficina e da unidade", () => {
    const r = esquemaComecar.safeParse({ organizacao: " Auto Center Vitória ", unidade: "Matriz" });
    expect(r.success && r.data.organizacao).toBe("Auto Center Vitória");
  });

  it("recusa nomes vazios", () => {
    const r = esquemaComecar.safeParse({ organizacao: "", unidade: "  " });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(Object.keys(errosDoFormulario(r.error)).sort()).toEqual(["organizacao", "unidade"]);
    }
  });
});

describe("errosDoFormulario", () => {
  it("fica com a primeira mensagem de cada campo", () => {
    const r = esquemaCadastro.safeParse({ nome: "", email: "", senha: "" });
    if (r.success) throw new Error("deveria falhar");
    const erros = errosDoFormulario(r.error);
    expect(typeof erros.nome).toBe("string");
    expect(erros.nome.length).toBeGreaterThan(0);
  });
});
