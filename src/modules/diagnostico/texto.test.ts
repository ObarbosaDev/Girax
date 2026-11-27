import { describe, expect, it } from "vitest";
import { decodificarArquivo, normalizar } from "./texto";

describe("normalizar", () => {
  it("tira acentos e passa para minúsculas", () => {
    expect(normalizar("Situação")).toBe("situacao");
    expect(normalizar("ORÇAMENTO")).toBe("orcamento");
  });

  it("troca pontuação e espaços repetidos por um espaço", () => {
    expect(normalizar("  Valor   (R$) ")).toBe("valor r");
    expect(normalizar("Data_do-Orçamento")).toBe("data do orcamento");
  });

  it("devolve vazio para texto sem letras nem números", () => {
    expect(normalizar("  --  ")).toBe("");
  });
});

describe("decodificarArquivo", () => {
  it("lê UTF-8", () => {
    const bytes = new TextEncoder().encode("Orçamento não aprovado");
    expect(decodificarArquivo(bytes)).toBe("Orçamento não aprovado");
  });

  it("lê Windows-1252, o padrão do Excel no Brasil", () => {
    // "ação" em Windows-1252: a, 0xE7 (ç), 0xE3 (ã), o
    const bytes = new Uint8Array([0x61, 0xe7, 0xe3, 0x6f]);
    expect(decodificarArquivo(bytes)).toBe("ação");
  });

  it("remove o BOM do UTF-8", () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("placa")]);
    expect(decodificarArquivo(bytes)).toBe("placa");
  });

  it("aceita ArrayBuffer", () => {
    const bytes = new TextEncoder().encode("valor");
    expect(decodificarArquivo(bytes.buffer as ArrayBuffer)).toBe("valor");
  });
});
