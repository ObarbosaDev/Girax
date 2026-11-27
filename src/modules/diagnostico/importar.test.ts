import { describe, expect, it } from "vitest";
import { LIMITE_DE_LINHAS, importarCsv } from "./importar";

const CABECALHO = "Data;Placa;Cliente;Telefone;Serviço;Valor;Status";

function csv(...linhas: string[]): string {
  return [CABECALHO, ...linhas].join("\n");
}

function aceito(texto: string) {
  const r = importarCsv(texto);
  if (!r.ok) throw new Error(`esperava sucesso, veio ${r.erro}`);
  return r;
}

describe("importarCsv · leitura", () => {
  it("lê um arquivo no padrão brasileiro (ponto e vírgula, vírgula decimal)", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;Maria Souza;(27) 99876-5432;Freios;1.280,50;Recusado"));
    expect(r.aceitas).toHaveLength(1);
    expect(r.aceitas[0]).toMatchObject({
      placa: "ABC1D23",
      cliente: "Maria Souza",
      telefone: "(27) 99876-5432",
      servico: "Freios",
      valor: 128050,
      status: "recusado",
    });
    expect(r.aceitas[0].data.toISOString()).toBe("2026-11-27T00:00:00.000Z");
  });

  it("detecta o separador vírgula", () => {
    const r = aceito("data,placa,valor,status\n27/11/2026,ABC1D23,350.00,aprovado");
    expect(r.aceitas).toHaveLength(1);
    expect(r.aceitas[0].valor).toBe(35000);
  });

  it("lê arquivo só com as colunas obrigatórias", () => {
    const r = aceito("data;placa;valor;status\n27/11/2026;ABC1D23;350,00;aprovado");
    expect(r.aceitas[0].cliente).toBeUndefined();
    expect(r.aceitas[0].telefone).toBeUndefined();
    expect(r.aceitas[0].servico).toBeUndefined();
  });

  it("aceita campo entre aspas com o separador dentro", () => {
    const r = aceito(csv('27/11/2026;ABC1D23;"Silva; João";;"Freios; discos";500,00;aprovado'));
    expect(r.aceitas[0].cliente).toBe("Silva; João");
    expect(r.aceitas[0].servico).toBe("Freios; discos");
  });

  it("ignora linhas em branco", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;100,00;aprovado", "", ";;;;;;", "28/11/2026;XYZ9K87;B;;S;200,00;recusado"));
    expect(r.aceitas).toHaveLength(2);
    expect(r.totalDeLinhas).toBe(2);
  });

  it("lê quilometragem quando a coluna existe", () => {
    const r = aceito("data;placa;valor;status;km\n27/11/2026;ABC1D23;350,00;aprovado;132.420");
    expect(r.aceitas[0].km).toBe(132420);
  });

  it("numera as linhas a partir do cabeçalho, como o Excel", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;100,00;aprovado", "28/11/2026;XYZ9K87;B;;S;200,00;recusado"));
    expect(r.aceitas.map((o) => o.linha)).toEqual([2, 3]);
  });
});

describe("RN-80 · linhas rejeitadas com o motivo", () => {
  it("rejeita data inválida", () => {
    const r = aceito(csv("31/02/2026;ABC1D23;A;;S;100,00;aprovado"));
    expect(r.aceitas).toHaveLength(0);
    expect(r.rejeitadas[0]).toMatchObject({ linha: 2, motivos: ["data_invalida"] });
  });

  it("rejeita placa inválida", () => {
    const r = aceito(csv("27/11/2026;ABC12;A;;S;100,00;aprovado"));
    expect(r.rejeitadas[0].motivos).toEqual(["placa_invalida"]);
  });

  it("rejeita valor ilegível ou zerado", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;grátis;aprovado", "27/11/2026;ABC1D23;A;;S;0,00;aprovado"));
    expect(r.rejeitadas.map((l) => l.motivos)).toEqual([["valor_invalido"], ["valor_invalido"]]);
  });

  it("RN-85 · rejeita status desconhecido em vez de presumir", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;100,00;talvez"));
    expect(r.rejeitadas[0].motivos).toEqual(["status_desconhecido"]);
    expect(r.aceitas).toHaveLength(0);
  });

  it("lista todos os motivos de uma linha com vários problemas", () => {
    const r = aceito(csv("ontem;XX;A;;S;nada;sei lá"));
    expect(r.rejeitadas[0].motivos).toEqual([
      "data_invalida",
      "placa_invalida",
      "valor_invalido",
      "status_desconhecido",
    ]);
  });

  it("devolve o conteúdo original da linha rejeitada", () => {
    const r = aceito(csv("ontem;ABC1D23;A;;S;100,00;aprovado"));
    expect(r.rejeitadas[0].original[0]).toBe("ontem");
  });

  it("uma linha ruim não impede as boas", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;100,00;aprovado", "ontem;XYZ9K87;B;;S;200,00;aprovado", "28/11/2026;QWE4R56;C;;S;300,00;recusado"));
    expect(r.aceitas).toHaveLength(2);
    expect(r.rejeitadas).toHaveLength(1);
    expect(r.totalDeLinhas).toBe(3);
  });

  it("toda linha de dados é aceita ou rejeitada, nunca some", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;S;100,00;aprovado", "ontem;X;B;;S;x;y", "28/11/2026;QWE4R56;C;;S;300,00;recusado"));
    expect(r.aceitas.length + r.rejeitadas.length).toBe(r.totalDeLinhas);
  });
});

describe("RN-81 · duplicadas são sinalizadas, não descartadas", () => {
  it("marca a repetição e conta", () => {
    const linha = "27/11/2026;ABC1D23;A;;Freios;500,00;recusado";
    const r = aceito(csv(linha, linha));
    expect(r.aceitas).toHaveLength(2);
    expect(r.aceitas.map((o) => o.duplicada)).toEqual([false, true]);
    expect(r.duplicadas).toBe(1);
  });

  it("serviços diferentes no mesmo dia e valor não são duplicata", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;Freios;500,00;recusado", "27/11/2026;ABC1D23;A;;Suspensão;500,00;recusado"));
    expect(r.duplicadas).toBe(0);
  });

  it("status diferente não é duplicata", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;Freios;500,00;recusado", "27/11/2026;ABC1D23;A;;Freios;500,00;aprovado"));
    expect(r.duplicadas).toBe(0);
  });

  it("ignora diferença de acento e caixa no serviço", () => {
    const r = aceito(csv("27/11/2026;ABC1D23;A;;Suspensão;500,00;recusado", "27/11/2026;ABC1D23;A;;SUSPENSAO;500,00;recusado"));
    expect(r.duplicadas).toBe(1);
  });
});

describe("erros do arquivo inteiro", () => {
  it("arquivo vazio", () => {
    expect(importarCsv("")).toEqual({ ok: false, erro: "arquivo_vazio" });
    expect(importarCsv("   \n  \n")).toEqual({ ok: false, erro: "arquivo_vazio" });
  });

  it("colunas obrigatórias faltando, listando quais", () => {
    const r = importarCsv("data;cliente\n27/11/2026;Maria");
    expect(r).toEqual({ ok: false, erro: "colunas_faltando", faltando: ["placa", "valor", "status"] });
  });

  it("arquivo só com cabeçalho devolve zero linhas, sem erro", () => {
    const r = aceito(CABECALHO);
    expect(r.aceitas).toHaveLength(0);
    expect(r.totalDeLinhas).toBe(0);
  });

  it("recusa arquivo acima do limite de linhas", () => {
    const linhas = Array.from({ length: LIMITE_DE_LINHAS + 1 }, () => "27/11/2026;ABC1D23;A;;S;100,00;aprovado");
    expect(importarCsv(csv(...linhas))).toEqual({ ok: false, erro: "limite_excedido" });
  });
});
