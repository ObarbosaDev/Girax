import { describe, expect, it } from "vitest";
import { lerData, lerKm, lerValor, normalizarPlaca, normalizarStatus, telefoneValido } from "./linha";

const iso = (d: Date | null) => d?.toISOString().slice(0, 10) ?? null;

describe("lerData", () => {
  it("lê o formato brasileiro", () => {
    expect(iso(lerData("27/11/2026"))).toBe("2026-11-27");
    expect(iso(lerData("5/3/2026"))).toBe("2026-03-05");
    expect(iso(lerData("05-03-2026"))).toBe("2026-03-05");
  });

  it("lê o formato ISO", () => {
    expect(iso(lerData("2026-11-27"))).toBe("2026-11-27");
  });

  it("ignora a hora", () => {
    expect(iso(lerData("27/11/2026 14:30"))).toBe("2026-11-27");
    expect(iso(lerData("2026-11-27T14:30:00"))).toBe("2026-11-27");
  });

  it("interpreta dia primeiro: 03/04 é 3 de abril", () => {
    expect(iso(lerData("03/04/2026"))).toBe("2026-04-03");
  });

  it("devolve meia-noite UTC", () => {
    expect(lerData("27/11/2026")?.toISOString()).toBe("2026-11-27T00:00:00.000Z");
  });

  it("recusa datas que não existem", () => {
    expect(lerData("31/02/2026")).toBeNull();
    expect(lerData("32/01/2026")).toBeNull();
    expect(lerData("10/13/2026")).toBeNull();
  });

  it("aceita 29/02 só em ano bissexto", () => {
    expect(iso(lerData("29/02/2028"))).toBe("2028-02-29");
    expect(lerData("29/02/2027")).toBeNull();
  });

  it("recusa ano de dois dígitos, ano absurdo e texto", () => {
    expect(lerData("27/11/26")).toBeNull();
    expect(lerData("27/11/1850")).toBeNull();
    expect(lerData("27/11/3000")).toBeNull();
    expect(lerData("ontem")).toBeNull();
    expect(lerData("")).toBeNull();
  });
});

describe("normalizarPlaca (RN-60)", () => {
  it("aceita placa antiga e Mercosul", () => {
    expect(normalizarPlaca("ABC-1234")).toBe("ABC1234");
    expect(normalizarPlaca("abc1d23")).toBe("ABC1D23");
    expect(normalizarPlaca(" ABC 1D23 ")).toBe("ABC1D23");
  });

  it("recusa tamanho errado e texto vazio", () => {
    expect(normalizarPlaca("ABC123")).toBeNull();
    expect(normalizarPlaca("ABC12345")).toBeNull();
    expect(normalizarPlaca("")).toBeNull();
    expect(normalizarPlaca("---")).toBeNull();
  });
});

describe("lerValor", () => {
  it("lê o padrão brasileiro", () => {
    expect(lerValor("1.234,56")).toBe(123456);
    expect(lerValor("R$ 350,00")).toBe(35000);
    expect(lerValor("350")).toBe(35000);
    expect(lerValor("12,5")).toBe(1250);
  });

  it("lê ponto decimal no padrão americano", () => {
    expect(lerValor("350.00")).toBe(35000);
    expect(lerValor("1234.5")).toBe(123450);
  });

  it("trata ponto com três dígitos como milhar, no padrão brasileiro", () => {
    expect(lerValor("1.500")).toBe(150000);
  });

  it("recusa zero, negativo e texto", () => {
    expect(lerValor("0")).toBeNull();
    expect(lerValor("0,00")).toBeNull();
    expect(lerValor("-10,00")).toBeNull();
    expect(lerValor("abc")).toBeNull();
    expect(lerValor("")).toBeNull();
    expect(lerValor("10,999")).toBeNull();
  });
});

describe("RN-85 · normalizarStatus", () => {
  it.each([
    ["Aprovado", "aprovado"],
    ["EXECUTADO", "aprovado"],
    ["Concluído", "aprovado"],
    ["pago", "aprovado"],
    ["Recusado", "recusado"],
    ["Reprovado", "recusado"],
    ["Não aprovado", "recusado"],
    ["cancelado", "recusado"],
    ["Pendente", "pendente"],
    ["Em aberto", "pendente"],
    ["Aguardando aprovação", "pendente"],
    ["Orçamento", "pendente"],
  ] as const)("%s → %s", (entrada, esperado) => {
    expect(normalizarStatus(entrada)).toBe(esperado);
  });

  it("não presume: status desconhecido vira null", () => {
    expect(normalizarStatus("talvez")).toBeNull();
    expect(normalizarStatus("")).toBeNull();
    expect(normalizarStatus("em análise")).toBeNull();
  });

  it("não confunde 'não aprovado' com 'aprovado'", () => {
    expect(normalizarStatus("não aprovado")).toBe("recusado");
  });
});

describe("lerKm", () => {
  it("lê números com ou sem separador de milhar", () => {
    expect(lerKm("132420")).toBe(132420);
    expect(lerKm("132.420")).toBe(132420);
    expect(lerKm("132.420 km")).toBe(132420);
  });

  it("devolve null para o que não é número", () => {
    expect(lerKm("")).toBeNull();
    expect(lerKm("muito")).toBeNull();
    expect(lerKm("-5")).toBeNull();
  });
});

describe("RN-22 · telefoneValido", () => {
  it("aceita celular e fixo com DDD", () => {
    expect(telefoneValido("(27) 99876-5432")).toBe(true);
    expect(telefoneValido("2733445566")).toBe(true);
    expect(telefoneValido("+55 27 99876-5432")).toBe(true);
  });

  it("recusa número curto, vazio ou ausente", () => {
    expect(telefoneValido("99876-5432")).toBe(false);
    expect(telefoneValido("")).toBe(false);
    expect(telefoneValido(undefined)).toBe(false);
  });
});
