import { describe, expect, it } from "vitest";
import { iconeDoServico } from "./icone-do-servico";

describe("iconeDoServico", () => {
  it.each([
    ["Pastilhas e discos de freio", "disco"],
    ["Troca de pastilhas", "disco"],
    ["Alinhamento e balanceamento", "pneu"],
    ["Pneus novos", "pneu"],
    ["Suspensão dianteira completa", "amortecedor"],
    ["Amortecedores traseiros", "amortecedor"],
    ["Troca de óleo", "gota"],
    ["Bateria 60Ah", "bateria"],
    ["Embreagem completa", "engrenagem"],
    ["Correia dentada e tensor", "correia"],
    ["Vela de ignição", "vela"],
    ["Escapamento", "escapamento"],
    ["Revisão de 30.000 km", "chave"],
    ["Revisão geral", "chave"],
  ] as const)("%s → %s", (servico, esperado) => {
    expect(iconeDoServico(servico)).toBe(esperado);
  });

  it("óleo vence filtro: 'troca de óleo e filtros' é óleo", () => {
    expect(iconeDoServico("Troca de óleo e filtros")).toBe("gota");
  });

  it("filtro sozinho é filtro", () => {
    expect(iconeDoServico("Filtro de ar")).toBe("filtro");
  });

  it("ignora acento e caixa", () => {
    expect(iconeDoServico("SUSPENSAO")).toBe("amortecedor");
    expect(iconeDoServico("óLeo")).toBe("gota");
  });

  it("serviço desconhecido, vazio ou ausente cai no carro", () => {
    expect(iconeDoServico("Lavagem completa")).toBe("carro-lado");
    expect(iconeDoServico("")).toBe("carro-lado");
    expect(iconeDoServico(undefined)).toBe("carro-lado");
  });

  it("em texto com vários serviços, vale o primeiro da lista de prioridade (freio antes de pneu)", () => {
    expect(iconeDoServico("Revisão de frota: freios e pneus")).toBe("disco");
  });
});
