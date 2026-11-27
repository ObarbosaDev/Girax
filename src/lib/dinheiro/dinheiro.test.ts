import { describe, expect, it } from "vitest";
import {
  aplicarPercentual,
  deTexto,
  formatar,
  formatarPontosBase,
  margemEmPontosBase,
  somar,
  subtrair,
} from "./index";

// RN-01: dinheiro sempre em centavos inteiros.
describe("somar e subtrair", () => {
  it("soma centavos sem erro de ponto flutuante", () => {
    // 0,10 + 0,20 em float dá 0,30000000000000004
    expect(somar(10, 20)).toBe(30);
  });

  it("soma vários valores", () => {
    expect(somar(35000, 278000, 100)).toBe(313100);
  });

  it("soma nenhum valor dá zero", () => {
    expect(somar()).toBe(0);
  });

  it("subtrai", () => {
    expect(subtrair(1000, 250)).toBe(750);
  });

  it("recusa valor que não é inteiro", () => {
    expect(() => somar(10.5, 1)).toThrow(RangeError);
  });

  it("recusa valor que não é número finito", () => {
    expect(() => somar(Number.NaN, 1)).toThrow(RangeError);
    expect(() => somar(Number.POSITIVE_INFINITY, 1)).toThrow(RangeError);
  });

  it("recusa estouro além do inteiro seguro", () => {
    expect(() => somar(Number.MAX_SAFE_INTEGER, 1)).toThrow(RangeError);
  });
});

describe("aplicarPercentual", () => {
  it("aplica 10% (1000 pontos-base)", () => {
    expect(aplicarPercentual(10050, 1000)).toBe(1005);
  });

  it("arredonda meio para cima", () => {
    // 50% de 101 = 50,5 -> 51
    expect(aplicarPercentual(101, 5000)).toBe(51);
  });

  it("arredonda para baixo abaixo da metade", () => {
    // 33,33% de 100 = 33,33 -> 33
    expect(aplicarPercentual(100, 3333)).toBe(33);
  });

  it("arredonda meio para longe do zero em valores negativos", () => {
    expect(aplicarPercentual(-101, 5000)).toBe(-51);
  });

  it("não estoura com valores grandes", () => {
    expect(aplicarPercentual(9_000_000_000_000_000, 10000)).toBe(9_000_000_000_000_000);
  });

  it("recusa pontos-base que não são inteiros", () => {
    expect(() => aplicarPercentual(100, 10.5)).toThrow(RangeError);
  });
});

describe("margemEmPontosBase", () => {
  it("calcula a margem do serviço (RN-50)", () => {
    // preço 1000, custo 700 -> lucro 300 -> 30,00%
    expect(margemEmPontosBase(100000, 70000)).toBe(3000);
  });

  it("arredonda para o ponto-base mais próximo", () => {
    // lucro 1 de 3 = 33,333...% -> 3333
    expect(margemEmPontosBase(3, 2)).toBe(3333);
  });

  it("margem negativa quando o custo supera o preço", () => {
    expect(margemEmPontosBase(1000, 1500)).toBe(-5000);
  });

  it("margem zero quando preço é igual ao custo", () => {
    expect(margemEmPontosBase(1000, 1000)).toBe(0);
  });

  it("recusa preço zero ou negativo", () => {
    expect(() => margemEmPontosBase(0, 100)).toThrow(RangeError);
    expect(() => margemEmPontosBase(-1, 100)).toThrow(RangeError);
  });
});

describe("deTexto", () => {
  it("lê valor em reais com vírgula", () => {
    expect(deTexto("1234,56")).toBe(123456);
  });

  it("lê separador de milhar e símbolo", () => {
    expect(deTexto("R$ 1.234,56")).toBe(123456);
  });

  it("lê valor sem decimais como reais inteiros", () => {
    expect(deTexto("350")).toBe(35000);
    expect(deTexto("1.234")).toBe(123400);
  });

  it("completa uma casa decimal", () => {
    expect(deTexto("12,5")).toBe(1250);
  });

  it("lê valor negativo", () => {
    expect(deTexto("-10,00")).toBe(-1000);
  });

  it("recusa mais de duas casas decimais", () => {
    expect(() => deTexto("10,999")).toThrow(RangeError);
  });

  it("recusa texto que não é valor", () => {
    expect(() => deTexto("abc")).toThrow(RangeError);
    expect(() => deTexto("")).toThrow(RangeError);
    expect(() => deTexto("1,2,3")).toThrow(RangeError);
  });
});

describe("formatarPontosBase", () => {
  it("formata como percentual com uma casa decimal", () => {
    expect(formatarPontosBase(7500)).toBe("75,0%");
    expect(formatarPontosBase(3333)).toBe("33,3%");
    expect(formatarPontosBase(10000)).toBe("100,0%");
    expect(formatarPontosBase(0)).toBe("0,0%");
  });

  it("formata valor negativo", () => {
    expect(formatarPontosBase(-500)).toMatch(/5,0%$/);
  });

  it("recusa valor que não é inteiro", () => {
    expect(() => formatarPontosBase(10.5)).toThrow(RangeError);
  });
});

describe("formatar", () => {
  // O Intl usa espaço não separável entre o símbolo e o número.
  const nbsp = " ";

  it("formata em reais", () => {
    expect(formatar(123456)).toBe(`R$${nbsp}1.234,56`);
  });

  it("formata zero", () => {
    expect(formatar(0)).toBe(`R$${nbsp}0,00`);
  });

  it("formata valor negativo", () => {
    expect(formatar(-1000)).toBe(`-R$${nbsp}10,00`);
  });

  it("formata centavos menores que um real", () => {
    expect(formatar(5)).toBe(`R$${nbsp}0,05`);
  });
});
