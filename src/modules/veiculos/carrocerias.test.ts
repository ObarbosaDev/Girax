import { describe, expect, it } from "vitest";
import { CARROCERIAS, MODELOS, ROTULO_DA_CARROCERIA, zonasPresentes } from "./carrocerias";
import { readFileSync } from "node:fs";
import { zonasDoServico } from "./zonas";

describe("modelos de veículo", () => {
  it("existem os dez tipos pedidos", () => {
    expect([...CARROCERIAS].sort()).toEqual(["caminhao", "camionete", "cupe", "hatch", "moto_carenada", "moto_naked", "moto_trail", "onibus", "pickup", "sedan"]);
    for (const c of CARROCERIAS) expect(ROTULO_DA_CARROCERIA[c].length).toBeGreaterThan(0);
  });

  it("todo contorno tem pelo menos 3 pontos finitos", () => {
    for (const c of CARROCERIAS) {
      for (const f of MODELOS[c].formas) {
        expect(f.pontos.length, c).toBeGreaterThanOrEqual(3);
        for (const [x, y] of f.pontos) expect(Number.isFinite(x) && Number.isFinite(y), c).toBe(true);
        expect(f.largura, c).toBeGreaterThan(0);
      }
    }
  });

  it("os contornos cabem no comprimento declarado", () => {
    for (const c of CARROCERIAS) {
      const m = MODELOS[c];
      for (const f of m.formas) {
        for (const [x] of f.pontos) expect(Math.abs(x), c).toBeLessThanOrEqual(m.comprimento / 2 + 0.2);
      }
    }
  });

  it("toda zona fica dentro do volume do veículo", () => {
    for (const c of CARROCERIAS) {
      const m = MODELOS[c];
      for (const [id, [x, y, z]] of Object.entries(m.zonas) as [string, readonly [number, number, number]][]) {
        expect(Math.abs(x), `${c} ${id}`).toBeLessThanOrEqual(m.comprimento / 2 + 0.2);
        expect(y, `${c} ${id}`).toBeGreaterThanOrEqual(0);
        expect(y, `${c} ${id}`).toBeLessThan(3.2);
        expect(Math.abs(z), `${c} ${id}`).toBeLessThanOrEqual(m.semiLargura + 0.3);
      }
    }
  });

  it("todo veículo tem freios, suspensão, rodas e motor nas posições certas", () => {
    for (const c of CARROCERIAS) {
      const z = MODELOS[c].zonas;
      for (const id of ["freio_diant", "freio_tras", "suspensao_diant", "suspensao_tras", "rodas", "motor"] as const) {
        expect(z[id], `${c} ${id}`).toBeDefined();
      }
      expect(z.freio_diant![0], c).toBeGreaterThan(z.freio_tras![0]);
    }
  });

  it("moto não tem ar-condicionado; carro e caminhão têm", () => {
    expect(zonasPresentes("moto_naked")).not.toContain("ar_condicionado");
    expect(zonasPresentes("moto_trail")).not.toContain("ar_condicionado");
    expect(zonasPresentes("sedan")).toContain("ar_condicionado");
    expect(zonasPresentes("caminhao")).toContain("ar_condicionado");
  });

  it("o freio fica na altura do eixo da roda", () => {
    for (const c of CARROCERIAS) {
      const m = MODELOS[c];
      const frente = m.rodas[0];
      expect(m.zonas.freio_diant![1], c).toBeCloseTo(frente.r, 1);
    }
  });

  it("serviço de ar-condicionado numa moto não marca nada", () => {
    expect(zonasDoServico("Ar-condicionado", zonasPresentes("moto_carenada"))).toEqual([]);
  });
});

describe("restrição do banco", () => {
  it("a lista da restrição do banco é igual à lista do código", () => {
    const sql = readFileSync("src/db/schema/veiculos.ts", "utf-8");
    const trecho = /in \(([^)]*)\)/.exec(sql.slice(sql.indexOf("veiculos_carroceria_valida")))?.[1] ?? "";
    const noBanco = [...trecho.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort();
    expect(noBanco).toEqual([...CARROCERIAS].sort());
  });
});
