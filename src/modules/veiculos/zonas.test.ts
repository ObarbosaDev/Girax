import { describe, expect, it } from "vitest";
import { ZONAS, zonasDoServico } from "./zonas";

describe("zonasDoServico", () => {
  it("freios sem lado marcam a frente e a traseira", () => {
    expect(zonasDoServico("Freios")).toEqual(["freio_diant", "freio_tras"]);
  });

  it("freios traseiros marcam só a traseira", () => {
    expect(zonasDoServico("Freios traseiros")).toEqual(["freio_tras"]);
  });

  it("pastilhas e discos dianteiros marcam só a frente", () => {
    expect(zonasDoServico("Pastilhas e discos dianteiros")).toEqual(["freio_diant"]);
  });

  it("suspensão dianteira completa", () => {
    expect(zonasDoServico("Suspensão dianteira completa")).toEqual(["suspensao_diant"]);
  });

  it("amortecedores traseiros", () => {
    expect(zonasDoServico("Amortecedores traseiros")).toEqual(["suspensao_tras"]);
  });

  it("suspensão sem lado marca as duas", () => {
    expect(zonasDoServico("Suspensão")).toEqual(["suspensao_diant", "suspensao_tras"]);
  });

  it("alinhamento e balanceamento marcam as rodas", () => {
    expect(zonasDoServico("Alinhamento e balanceamento")).toEqual(["rodas"]);
  });

  it("troca de óleo e filtros marca o motor", () => {
    expect(zonasDoServico("Troca de óleo e filtros")).toEqual(["motor"]);
  });

  it("vários assuntos num texto só somam as zonas, sem repetir", () => {
    expect(zonasDoServico("Revisão de frota: freios e pneus (3 veículos)")).toEqual(["freio_diant", "freio_tras", "rodas"]);
  });

  it("revisão completa marca motor, freios e suspensão", () => {
    const z = zonasDoServico("Revisão completa");
    expect(z).toContain("motor");
    expect(z).toContain("freio_diant");
    expect(z).toContain("suspensao_tras");
  });

  it("peças específicas", () => {
    expect(zonasDoServico("Bateria")).toEqual(["bateria"]);
    expect(zonasDoServico("Embreagem completa")).toEqual(["cambio"]);
    expect(zonasDoServico("Ar-condicionado")).toEqual(["ar_condicionado"]);
    expect(zonasDoServico("Escapamento")).toEqual(["escapamento"]);
    expect(zonasDoServico("Injeção eletrônica")).toEqual(["motor"]);
  });

  it("sem serviço ou sem correspondência, devolve vazio", () => {
    expect(zonasDoServico(undefined)).toEqual([]);
    expect(zonasDoServico("")).toEqual([]);
    expect(zonasDoServico("Lavagem")).toEqual([]);
  });
});

describe("zonasDoServico com as zonas do veículo", () => {
  it("descarta o que o veículo não tem", () => {
    expect(zonasDoServico("Ar-condicionado", ["motor", "rodas"])).toEqual([]);
    expect(zonasDoServico("Freios e pneus", ["freio_diant", "rodas"])).toEqual(["freio_diant", "rodas"]);
  });
});

describe("ZONAS", () => {
  it("toda zona tem rótulo", () => {
    for (const [id, z] of Object.entries(ZONAS)) expect(z.rotulo.length, id).toBeGreaterThan(0);
  });
});
