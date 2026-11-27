import { describe, expect, it } from "vitest";
import { extrairCookie } from "./cookies";

describe("extrairCookie", () => {
  it("acha um cookie pelo nome", () => {
    expect(extrairCookie("a=1; girax_unidade=abc; b=2", "girax_unidade")).toBe("abc");
  });

  it("acha o primeiro e o último", () => {
    expect(extrairCookie("x=1; y=2", "x")).toBe("1");
    expect(extrairCookie("x=1; y=2", "y")).toBe("2");
  });

  it("devolve undefined quando não existe", () => {
    expect(extrairCookie("a=1", "b")).toBeUndefined();
    expect(extrairCookie("", "b")).toBeUndefined();
    expect(extrairCookie(null, "b")).toBeUndefined();
  });

  it("não confunde um nome que é sufixo de outro", () => {
    expect(extrairCookie("meu_girax_unidade=errado", "girax_unidade")).toBeUndefined();
  });

  it("não confunde com o valor de outro cookie", () => {
    expect(extrairCookie("a=girax_unidade=x", "girax_unidade")).toBeUndefined();
  });

  it("aceita espaços ao redor e valor com sinal de igual", () => {
    expect(extrairCookie("  a = 1 ;  token = abc=def ", "token")).toBe("abc=def");
  });

  it("decodifica valor com escape de URL", () => {
    expect(extrairCookie("n=Jo%C3%A3o", "n")).toBe("João");
  });

  it("devolve o valor bruto se o escape for inválido, sem estourar", () => {
    expect(extrairCookie("n=%E0%A4%A", "n")).toBe("%E0%A4%A");
  });

  it("ignora cookie sem nome ou sem valor", () => {
    expect(extrairCookie("=1; b", "b")).toBeUndefined();
  });
});
