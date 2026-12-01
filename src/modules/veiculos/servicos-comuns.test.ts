import { describe, expect, it } from "vitest";
import { SERVICOS_COMUNS } from "./servicos-comuns";
import { zonasDoServico } from "./zonas";

describe("SERVICOS_COMUNS", () => {
  it("todo serviço da lista marca pelo menos uma peça no desenho", () => {
    for (const s of SERVICOS_COMUNS) expect(zonasDoServico(s).length, s).toBeGreaterThan(0);
  });

  it("não repete serviço", () => {
    expect(new Set(SERVICOS_COMUNS).size).toBe(SERVICOS_COMUNS.length);
  });
});
