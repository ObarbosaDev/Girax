import { describe, expect, it } from "vitest";
import { mapearCabecalho } from "./cabecalho";

describe("RN-84 · mapearCabecalho", () => {
  it("reconhece os nomes mais comuns", () => {
    const { indices, faltando } = mapearCabecalho(["Data", "Placa", "Cliente", "Valor", "Status"]);
    expect(indices).toEqual({ data: 0, placa: 1, cliente: 2, valor: 3, status: 4 });
    expect(faltando).toEqual([]);
  });

  it("ignora maiúsculas, acentos e pontuação", () => {
    const { indices } = mapearCabecalho(["DATA DO ORÇAMENTO", "Placa do Veículo", "Valor (R$)", "Situação"]);
    expect(indices).toEqual({ data: 0, placa: 1, valor: 2, status: 3 });
  });

  it("reconhece os campos opcionais", () => {
    const { indices } = mapearCabecalho([
      "data", "placa", "valor", "status", "Cliente", "WhatsApp", "Serviço", "KM",
    ]);
    expect(indices).toMatchObject({ cliente: 4, telefone: 5, servico: 6, km: 7 });
  });

  it("devolve a posição certa mesmo com colunas desconhecidas no meio", () => {
    const { indices } = mapearCabecalho(["id", "data", "obs", "placa", "valor", "status"]);
    expect(indices).toEqual({ data: 1, placa: 3, valor: 4, status: 5 });
  });

  it("lista os campos obrigatórios que faltam", () => {
    const { faltando } = mapearCabecalho(["data", "cliente"]);
    expect(faltando).toEqual(["placa", "valor", "status"]);
  });

  it("não usa a mesma coluna para dois campos", () => {
    // "veiculo" é sinônimo de placa; "nome" de cliente. Uma coluna só serve a um campo.
    const { indices } = mapearCabecalho(["veiculo", "valor", "status", "data"]);
    expect(indices.placa).toBe(0);
    expect(new Set(Object.values(indices)).size).toBe(Object.values(indices).length);
  });

  it("usa a primeira coluna quando há duas candidatas", () => {
    const { indices } = mapearCabecalho(["data", "data do orcamento", "placa", "valor", "status"]);
    expect(indices.data).toBe(0);
  });

  it("arquivo sem cabeçalho reconhecível falta tudo", () => {
    const { faltando } = mapearCabecalho(["a", "b", "c"]);
    expect(faltando).toEqual(["data", "placa", "valor", "status"]);
  });
});
