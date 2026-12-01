import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { criarBanco, type Banco } from "@/db";
import { organizacoes, unidades } from "@/db/schema";
import { ErroVeiculo, buscarVeiculo, contarDaUnidade, listarVeiculos, registrarVeiculo } from "./servico";

/** Registro e lista de veículos contra o PostgreSQL real, com o papel limitado da aplicação. */

let app: { db: Banco; encerrar: () => Promise<void> };
let dono: Pool;

/** Cria uma unidade nova para cada teste, para um não interferir no outro. */
async function novaUnidade(nome = "Unidade"): Promise<string> {
  const d = drizzle(dono);
  const [org] = await d.insert(organizacoes).values({ nome: "Org de teste" }).returning();
  const [u] = await d.insert(unidades).values({ organizacaoId: org.id, nome }).returning();
  return u.id;
}

async function erroDe(promessa: Promise<unknown>): Promise<unknown> {
  try {
    await promessa;
  } catch (erro) {
    return erro;
  }
  return undefined;
}

beforeAll(() => {
  app = criarBanco(process.env.DATABASE_URL_TESTE!);
  dono = new Pool({ connectionString: process.env.DATABASE_MIGRATION_URL_TESTE! });
});

afterAll(async () => {
  await app.encerrar();
  await dono.end();
});

describe("registrarVeiculo", () => {
  it("registra um veículo só com a placa", async () => {
    const u = await novaUnidade();
    const r = await registrarVeiculo(app.db, u, { placa: "ABC1D23" });
    expect(r.placa).toBe("ABC1D23");

    const lista = await listarVeiculos(app.db, u);
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ placa: "ABC1D23", marca: null, clienteNome: null });
  });

  it("registra todos os campos, criando o cliente junto e ligando os dois", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, {
      placa: "XYZ9K87",
      marca: "Honda",
      modelo: "Civic",
      ano: 2021,
      km: 132420,
      clienteNome: "Maria Souza",
      clienteTelefone: "(27) 99876-5432",
    });

    const [v] = await listarVeiculos(app.db, u);
    expect(v).toMatchObject({
      placa: "XYZ9K87",
      marca: "Honda",
      modelo: "Civic",
      ano: 2021,
      kmAtual: 132420,
      clienteNome: "Maria Souza",
      clienteTelefone: "(27) 99876-5432",
    });
    expect(await contarDaUnidade(app.db, u)).toEqual({ veiculos: 1, clientes: 1, veiculosComCliente: 1 });
  });

  it("recusa placa repetida na mesma unidade, com um erro que a tela entende", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, { placa: "ABC1D23" });

    const erro = await erroDe(registrarVeiculo(app.db, u, { placa: "ABC1D23" }));
    expect(erro).toBeInstanceOf(ErroVeiculo);
    expect((erro as ErroVeiculo).codigo).toBe("placa_duplicada");
  });

  it("não deixa cliente órfão quando a placa é recusada (a transação desfaz tudo)", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, { placa: "ABC1D23" });
    const antes = await contarDaUnidade(app.db, u);

    await erroDe(registrarVeiculo(app.db, u, { placa: "ABC1D23", clienteNome: "Cliente Fantasma" }));

    expect(await contarDaUnidade(app.db, u)).toEqual(antes);
  });

  it("a mesma placa pode existir em unidades diferentes", async () => {
    const a = await novaUnidade("A");
    const b = await novaUnidade("B");
    await registrarVeiculo(app.db, a, { placa: "ABC1D23" });
    await expect(registrarVeiculo(app.db, b, { placa: "ABC1D23" })).resolves.toBeDefined();
  });

  it("outro erro do banco não é disfarçado de placa duplicada", async () => {
    const erro = await erroDe(registrarVeiculo(app.db, crypto.randomUUID(), { placa: "ABC1D23" }));
    expect(erro).toBeDefined();
    expect(erro).not.toBeInstanceOf(ErroVeiculo);
  });
});

describe("buscarVeiculo", () => {
  it("acha o veículo da própria unidade, com o tipo e o cliente", async () => {
    const u = await novaUnidade();
    const { id } = await registrarVeiculo(app.db, u, { placa: "BUS1A23", carroceria: "onibus", clienteNome: "Viação Sul" });
    const v = await buscarVeiculo(app.db, u, id);
    expect(v?.placa).toBe("BUS1A23");
    expect(v?.carroceria).toBe("onibus");
    expect(v?.clienteNome).toBe("Viação Sul");
  });

  it("não acha veículo de outra unidade (ADR 0002)", async () => {
    const a = await novaUnidade("A");
    const b = await novaUnidade("B");
    const { id } = await registrarVeiculo(app.db, a, { placa: "ISO1A23" });
    expect(await buscarVeiculo(app.db, b, id)).toBeNull();
  });

  it("id que não é UUID devolve nulo sem ir ao banco", async () => {
    const u = await novaUnidade();
    expect(await buscarVeiculo(app.db, u, "1; drop table veiculos")).toBeNull();
    expect(await buscarVeiculo(app.db, u, "00000000-0000-0000-0000-000000000000")).toBeNull();
  });
});

describe("tipo do veículo", () => {
  it("grava e devolve o tipo na lista", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, { placa: "MOT1A23", carroceria: "moto_trail" });
    await registrarVeiculo(app.db, u, { placa: "SEM1A23" });
    const lista = await listarVeiculos(app.db, u);
    expect(lista.find((v) => v.placa === "MOT1A23")?.carroceria).toBe("moto_trail");
    expect(lista.find((v) => v.placa === "SEM1A23")?.carroceria).toBeNull();
  });

  it("o banco recusa um tipo fora da lista", async () => {
    const u = await novaUnidade();
    const erro = await erroDe(registrarVeiculo(app.db, u, { placa: "ERR1A23", carroceria: "foguete" as never }));
    expect(erro).toBeDefined();
    expect(erro).not.toBeInstanceOf(ErroVeiculo);
  });
});

describe("listarVeiculos", () => {
  it("mostra só os veículos da própria unidade (ADR 0002)", async () => {
    const a = await novaUnidade("A");
    const b = await novaUnidade("B");
    await registrarVeiculo(app.db, a, { placa: "AAA1A11" });
    await registrarVeiculo(app.db, b, { placa: "BBB2B22" });

    expect((await listarVeiculos(app.db, a)).map((v) => v.placa)).toEqual(["AAA1A11"]);
    expect((await listarVeiculos(app.db, b)).map((v) => v.placa)).toEqual(["BBB2B22"]);
  });

  it("devolve o mais recente primeiro", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, { placa: "AAA1A11" });
    await registrarVeiculo(app.db, u, { placa: "BBB2B22" });
    await registrarVeiculo(app.db, u, { placa: "CCC3C33" });

    expect((await listarVeiculos(app.db, u)).map((v) => v.placa)).toEqual(["CCC3C33", "BBB2B22", "AAA1A11"]);
  });

  it("respeita o limite", async () => {
    const u = await novaUnidade();
    for (const placa of ["AAA1A11", "BBB2B22", "CCC3C33"]) await registrarVeiculo(app.db, u, { placa });
    expect(await listarVeiculos(app.db, u, { limite: 2 })).toHaveLength(2);
  });

  describe("busca", () => {
    async function cenario() {
      const u = await novaUnidade();
      await registrarVeiculo(app.db, u, { placa: "ABC1D23", clienteNome: "Maria Souza" });
      await registrarVeiculo(app.db, u, { placa: "XYZ9K87", clienteNome: "João Pereira" });
      await registrarVeiculo(app.db, u, { placa: "QWE4R56" });
      return u;
    }

    it("acha por pedaço da placa, em qualquer caixa e com hífen", async () => {
      const u = await cenario();
      expect((await listarVeiculos(app.db, u, { busca: "abc" })).map((v) => v.placa)).toEqual(["ABC1D23"]);
      expect((await listarVeiculos(app.db, u, { busca: "xyz-9k" })).map((v) => v.placa)).toEqual(["XYZ9K87"]);
    });

    it("acha pelo nome do cliente, em qualquer caixa", async () => {
      const u = await cenario();
      expect((await listarVeiculos(app.db, u, { busca: "pereira" })).map((v) => v.placa)).toEqual(["XYZ9K87"]);
    });

    it("sem resultado devolve lista vazia", async () => {
      const u = await cenario();
      expect(await listarVeiculos(app.db, u, { busca: "zzzzz" })).toEqual([]);
    });

    it("busca vazia ou só com espaços devolve tudo", async () => {
      const u = await cenario();
      expect(await listarVeiculos(app.db, u, { busca: "   " })).toHaveLength(3);
      expect(await listarVeiculos(app.db, u, { busca: "" })).toHaveLength(3);
    });

    it("% e _ valem como texto, não como curinga", async () => {
      const u = await cenario();
      expect(await listarVeiculos(app.db, u, { busca: "%" })).toEqual([]);
      expect(await listarVeiculos(app.db, u, { busca: "_" })).toEqual([]);
    });

    it("a busca não atravessa para outra unidade", async () => {
      const u = await cenario();
      const outra = await novaUnidade("Outra");
      expect(await listarVeiculos(app.db, outra, { busca: "ABC" })).toEqual([]);
      expect(await listarVeiculos(app.db, u, { busca: "ABC" })).toHaveLength(1);
    });
  });
});

describe("contarDaUnidade", () => {
  it("unidade nova tem zero", async () => {
    expect(await contarDaUnidade(app.db, await novaUnidade())).toEqual({ veiculos: 0, clientes: 0, veiculosComCliente: 0 });
  });

  it("conta só a própria unidade", async () => {
    const a = await novaUnidade("A");
    const b = await novaUnidade("B");
    await registrarVeiculo(app.db, a, { placa: "AAA1A11", clienteNome: "Cliente A" });
    await registrarVeiculo(app.db, a, { placa: "BBB2B22" });
    await registrarVeiculo(app.db, b, { placa: "CCC3C33" });

    expect(await contarDaUnidade(app.db, a)).toEqual({ veiculos: 2, clientes: 1, veiculosComCliente: 1 });
    expect(await contarDaUnidade(app.db, b)).toEqual({ veiculos: 1, clientes: 0, veiculosComCliente: 0 });
  });

  it("conta quantos veículos já têm cliente ligado", async () => {
    const u = await novaUnidade();
    await registrarVeiculo(app.db, u, { placa: "AAA1A11", clienteNome: "Com cliente" });
    await registrarVeiculo(app.db, u, { placa: "BBB2B22", clienteNome: "Outro cliente" });
    await registrarVeiculo(app.db, u, { placa: "CCC3C33" });
    expect(await contarDaUnidade(app.db, u)).toEqual({ veiculos: 3, clientes: 2, veiculosComCliente: 2 });
  });
});
