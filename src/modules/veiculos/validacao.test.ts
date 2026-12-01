import { describe, expect, it } from "vitest";
import { validarVeiculo } from "./validacao";

const ANO_ATUAL = 2026;
const valido = { placa: "ABC1D23" };
const validar = (bruto: Record<string, string>) => validarVeiculo(bruto, ANO_ATUAL);

function aceito(bruto: Record<string, string>) {
  const r = validar(bruto);
  if (!r.ok) throw new Error(`esperava sucesso, vieram erros: ${JSON.stringify(r.erros)}`);
  return r.dados;
}

function erros(bruto: Record<string, string>) {
  const r = validar(bruto);
  if (r.ok) throw new Error("esperava erros");
  return r.erros;
}

describe("placa (RN-60)", () => {
  it("só a placa é obrigatória", () => {
    expect(aceito(valido)).toEqual({ placa: "ABC1D23" });
  });

  it("normaliza: maiúsculas, sem hífen nem espaço", () => {
    expect(aceito({ placa: " abc-1d23 " }).placa).toBe("ABC1D23");
    expect(aceito({ placa: "abc1234" }).placa).toBe("ABC1234");
  });

  it("recusa placa vazia ou com tamanho errado", () => {
    expect(erros({ placa: "" }).placa).toMatch(/placa/i);
    expect(erros({ placa: "ABC12" }).placa).toMatch(/placa/i);
    expect(erros({ placa: "ABC12345" }).placa).toMatch(/placa/i);
  });
});

describe("marca e modelo", () => {
  it("aceitam texto e tiram espaços", () => {
    const d = aceito({ ...valido, marca: "  Honda ", modelo: " Civic EXL " });
    expect(d).toMatchObject({ marca: "Honda", modelo: "Civic EXL" });
  });

  it("vazio vira ausente, não texto vazio", () => {
    const d = aceito({ ...valido, marca: "   ", modelo: "" });
    expect(d.marca).toBeUndefined();
    expect(d.modelo).toBeUndefined();
  });

  it("recusam texto acima de 60 caracteres", () => {
    expect(erros({ ...valido, modelo: "x".repeat(61) }).modelo).toBeDefined();
  });
});

describe("tipo do veículo (carroceria)", () => {
  it("é opcional", () => {
    expect(aceito(valido).carroceria).toBeUndefined();
    expect(aceito({ ...valido, carroceria: "" }).carroceria).toBeUndefined();
  });

  it("aceita cada tipo da lista", () => {
    for (const c of ["hatch", "sedan", "cupe", "pickup", "camionete", "moto_carenada", "moto_naked", "moto_trail", "caminhao", "onibus"]) {
      expect(aceito({ ...valido, carroceria: c }).carroceria).toBe(c);
    }
  });

  it("recusa um tipo que não existe", () => {
    expect(erros({ ...valido, carroceria: "foguete" }).carroceria).toBe("Escolha um tipo da lista.");
  });
});

describe("ano", () => {
  it("aceita um ano plausível", () => {
    expect(aceito({ ...valido, ano: "2021" }).ano).toBe(2021);
  });

  it("aceita o ano seguinte ao atual (modelo do ano)", () => {
    expect(aceito({ ...valido, ano: "2027" }).ano).toBe(2027);
  });

  it("recusa ano futuro demais, antigo demais ou que não é número", () => {
    expect(erros({ ...valido, ano: "2028" }).ano).toBeDefined();
    expect(erros({ ...valido, ano: "1949" }).ano).toBeDefined();
    expect(erros({ ...valido, ano: "vinte" }).ano).toBeDefined();
    expect(erros({ ...valido, ano: "2021.5" }).ano).toBeDefined();
  });

  it("vazio é ausente", () => {
    expect(aceito({ ...valido, ano: "" }).ano).toBeUndefined();
  });
});

describe("quilometragem", () => {
  it("aceita com ou sem separador de milhar", () => {
    expect(aceito({ ...valido, km: "132420" }).km).toBe(132420);
    expect(aceito({ ...valido, km: "132.420" }).km).toBe(132420);
  });

  it("aceita zero (carro novo)", () => {
    expect(aceito({ ...valido, km: "0" }).km).toBe(0);
  });

  it("recusa negativa, texto e valor absurdo", () => {
    expect(erros({ ...valido, km: "-5" }).km).toBeDefined();
    expect(erros({ ...valido, km: "muito" }).km).toBeDefined();
    expect(erros({ ...valido, km: "9999999" }).km).toBeDefined();
  });

  it("vazio é ausente", () => {
    expect(aceito({ ...valido, km: "" }).km).toBeUndefined();
  });
});

describe("cliente (opcional)", () => {
  it("aceita nome e telefone", () => {
    const d = aceito({ ...valido, clienteNome: " Maria Souza ", clienteTelefone: "(27) 99876-5432" });
    expect(d).toMatchObject({ clienteNome: "Maria Souza", clienteTelefone: "(27) 99876-5432" });
  });

  it("aceita só o nome", () => {
    const d = aceito({ ...valido, clienteNome: "Maria Souza" });
    expect(d.clienteNome).toBe("Maria Souza");
    expect(d.clienteTelefone).toBeUndefined();
  });

  it("telefone sem nome pede o nome", () => {
    expect(erros({ ...valido, clienteTelefone: "(27) 99876-5432" }).clienteNome).toMatch(/nome/i);
  });

  it("recusa telefone incompleto, pedindo o DDD (RN-22)", () => {
    expect(erros({ ...valido, clienteNome: "Maria", clienteTelefone: "99876-5432" }).clienteTelefone).toMatch(/DDD/);
  });

  it("recusa nome acima de 120 caracteres", () => {
    expect(erros({ ...valido, clienteNome: "x".repeat(121) }).clienteNome).toBeDefined();
  });
});

describe("vários erros de uma vez", () => {
  it("devolve um erro por campo, para o formulário mostrar todos juntos", () => {
    const e = erros({ placa: "x", ano: "1800", km: "-1" });
    expect(Object.keys(e).sort()).toEqual(["ano", "km", "placa"]);
  });
});
