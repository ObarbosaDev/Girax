import { describe, expect, it } from "vitest";
import { acumular, caminhoDaLinha, gerarDesempenhoDeExemplo, taxaEntreEtapas, variacaoEmPontosBase } from "./desempenho";

const HOJE = new Date(Date.UTC(2026, 11, 20)); // 20 de dezembro de 2026

describe("gerarDesempenhoDeExemplo", () => {
  const d = gerarDesempenhoDeExemplo(HOJE);

  it("é determinístico: a mesma data dá o mesmo resultado", () => {
    expect(gerarDesempenhoDeExemplo(HOJE)).toEqual(d);
  });

  it("a série do mês vai até hoje e a do mês anterior fecha o mês inteiro", () => {
    expect(d.mes).toHaveLength(20);
    expect(d.mesAnterior).toHaveLength(30); // novembro
  });

  it("só tem centavos inteiros e nunca valor negativo", () => {
    for (const v of [...d.mes, ...d.mesAnterior]) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
    }
  });

  it("no começo do mês, o exemplo ainda mostra pelo menos 18 dias", () => {
    expect(gerarDesempenhoDeExemplo(new Date(Date.UTC(2026, 11, 1))).mes).toHaveLength(18);
  });

  it("domingo não fatura", () => {
    // 6 de dezembro de 2026 é domingo: índice 5
    expect(d.mes[5]).toBe(0);
  });

  it("o funil nunca cresce de uma etapa para a seguinte", () => {
    const q = d.funil.map((e) => e.quantidade);
    expect([...q].sort((a, b) => b - a)).toEqual(q);
  });

  it("a soma por serviço é igual ao faturamento do mês", () => {
    const soma = d.porServico.reduce((t, s) => t + s.valor, 0);
    expect(soma).toBe(d.mes.reduce((t, v) => t + v, 0));
  });

  it("os serviços vêm do maior para o menor", () => {
    const v = d.porServico.map((s) => s.valor);
    expect([...v].sort((a, b) => b - a)).toEqual(v);
  });
});

describe("indicadores, calor e movimentações", () => {
  const d = gerarDesempenhoDeExemplo(HOJE);

  it("cada indicador tem 14 pontos e números inteiros", () => {
    expect(d.indicadores.length).toBeGreaterThanOrEqual(6);
    for (const i of d.indicadores) {
      expect(i.serie).toHaveLength(14);
      expect(Number.isInteger(i.valor) && Number.isInteger(i.anterior)).toBe(true);
    }
  });

  it("o mapa de calor tem 6 dias por 10 horas, sem negativos", () => {
    expect(d.calor).toHaveLength(6);
    for (const dia of d.calor) {
      expect(dia).toHaveLength(10);
      for (const n of dia) expect(n).toBeGreaterThanOrEqual(0);
    }
  });

  it("as movimentações vêm da mais recente para a mais antiga", () => {
    const horas = d.movimentacoes.map((m) => m.hora);
    expect([...horas].sort().reverse()).toEqual(horas);
  });

  it("só movimentação de dinheiro tem valor", () => {
    for (const m of d.movimentacoes) {
      expect(m.valor !== undefined).toBe(m.tipo === "recebido" || m.tipo === "aprovado");
    }
  });
});

describe("acumular", () => {
  it("soma corrida", () => {
    expect(acumular([100, 0, 250])).toEqual([100, 100, 350]);
  });
  it("lista vazia", () => {
    expect(acumular([])).toEqual([]);
  });
});

describe("variacaoEmPontosBase", () => {
  it("alta de 25%", () => {
    expect(variacaoEmPontosBase(125, 100)).toBe(2500);
  });
  it("queda de 10%", () => {
    expect(variacaoEmPontosBase(90, 100)).toBe(-1000);
  });
  it("sem base de comparação, devolve null", () => {
    expect(variacaoEmPontosBase(50, 0)).toBeNull();
  });
});

describe("taxaEntreEtapas", () => {
  it("proporção em pontos-base", () => {
    expect(taxaEntreEtapas(78, 120)).toBe(6500);
  });
  it("etapa anterior zerada devolve null", () => {
    expect(taxaEntreEtapas(0, 0)).toBeNull();
  });
});

describe("caminhoDaLinha", () => {
  it("vazio sem pontos", () => {
    expect(caminhoDaLinha([], { largura: 100, altura: 50, maximo: 10 })).toBe("");
  });
  it("um ponto só vira um traço no meio, sem dividir por zero", () => {
    expect(caminhoDaLinha([5], { largura: 100, altura: 50, maximo: 10 })).toBe("M0 25");
  });
  it("distribui no eixo X e inverte o Y (maior valor, mais alto)", () => {
    expect(caminhoDaLinha([0, 10], { largura: 100, altura: 50, maximo: 10 })).toBe("M0 50L100 0");
  });
  it("máximo zero não gera NaN", () => {
    expect(caminhoDaLinha([0, 0], { largura: 100, altura: 50, maximo: 0 })).not.toContain("NaN");
  });
});
