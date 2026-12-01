import { describe, expect, it } from "vitest";
import { dinheiroCompacto, valorDoIndicador, variacaoComSinal } from "./formato";

describe("dinheiroCompacto", () => {
  it("abaixo de mil reais, mostra o valor", () => {
    expect(dinheiroCompacto(90_000)).toBe("R$ 900");
  });
  it("em milhares", () => {
    expect(dinheiroCompacto(350_000)).toBe("R$ 3,5 mil");
  });
  it("em milhões", () => {
    expect(dinheiroCompacto(120_000_000)).toBe("R$ 1,2 mi");
  });
  it("zero", () => {
    expect(dinheiroCompacto(0)).toBe("R$ 0");
  });
});

describe("variacaoComSinal", () => {
  it("alta leva +", () => {
    expect(variacaoComSinal(820)).toBe("+8,2%");
  });
  it("queda leva -", () => {
    expect(variacaoComSinal(-300)).toBe("-3,0%");
  });
  it("zero não leva sinal", () => {
    expect(variacaoComSinal(0)).toBe("0,0%");
  });
  it("sem base", () => {
    expect(variacaoComSinal(null)).toBe("sem base");
  });
});

describe("valorDoIndicador", () => {
  it("cada formato", () => {
    expect(valorDoIndicador(2_500, "percentual")).toBe("25,0%");
    expect(valorDoIndicador(1_234, "inteiro")).toBe("1.234");
    expect(valorDoIndicador(100_000, "dinheiro")).toMatch(/R\$\s?1\.000,00/);
  });
});
