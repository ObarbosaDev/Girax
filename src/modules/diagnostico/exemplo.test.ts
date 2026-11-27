import { describe, expect, it } from "vitest";
import { analisar } from "./analisar";
import { gerarCsvDeExemplo } from "./exemplo";
import { importarCsv } from "./importar";

const HOJE = new Date("2026-11-27T00:00:00.000Z");

function rodar() {
  const lido = importarCsv(gerarCsvDeExemplo(HOJE));
  if (!lido.ok) throw new Error(`o exemplo não deveria falhar: ${lido.erro}`);
  return { lido, relatorio: analisar(lido.aceitas, { hoje: HOJE }) };
}

describe("dados de exemplo do diagnóstico", () => {
  it("mostra a conferência da leitura: 2 linhas rejeitadas e 1 duplicada", () => {
    const { lido } = rodar();
    expect(lido.rejeitadas.map((l) => l.motivos)).toEqual([["data_invalida"], ["status_desconhecido"]]);
    expect(lido.duplicadas).toBe(1);
    expect(lido.aceitas.length + lido.rejeitadas.length).toBe(lido.totalDeLinhas);
  });

  it("não conta o recusado que depois foi aprovado (RN-87)", () => {
    const { relatorio } = rodar();
    expect(relatorio.oportunidades.some((o) => o.placa === "FGH1J23")).toBe(false);
  });

  it("conta a suspensão recusada no mesmo dia em que o óleo foi aprovado", () => {
    const { relatorio } = rodar();
    const suspensao = relatorio.oportunidades.find((o) => o.placa === "KLM8N90");
    expect(suspensao).toMatchObject({ tipo: "orcamento_perdido", valor: 2780_00 });
  });

  it("não sugere retorno para um veículo com orçamento perdido (RN-89)", () => {
    const { relatorio } = rodar();
    const doKLM = relatorio.oportunidades.filter((o) => o.placa === "KLM8N90");
    expect(doKLM).toHaveLength(1);
  });

  it("estima o retorno pela mediana dos serviços do veículo (RN-88)", () => {
    const { relatorio } = rodar();
    const retorno = relatorio.oportunidades.find((o) => o.placa === "ZAQ3W45");
    // mediana de 330,00 e 1.200,00
    expect(retorno).toMatchObject({ tipo: "retorno_vencido", estimativa: true, valor: 765_00 });
  });

  it("deixa o orçamento pendente de 6 dias em aberto, fora do detectado", () => {
    const { relatorio } = rodar();
    expect(relatorio.emAberto.quantidade).toBe(2);
    expect(relatorio.oportunidades.some((o) => o.placa === "MNB2V34")).toBe(false);
  });

  it("inclui um cliente com nome muito longo, para testar o corte do texto", () => {
    const { relatorio } = rodar();
    expect(relatorio.oportunidades.some((o) => (o.cliente?.length ?? 0) > 60)).toBe(true);
  });

  it("tem oportunidades com e sem contato", () => {
    const { relatorio } = rodar();
    expect(relatorio.comContato).toBeGreaterThan(0);
    expect(relatorio.semContato).toBeGreaterThan(0);
  });

  it("o cenário é estável: mesmo total e mesma lista", () => {
    const { relatorio } = rodar();
    // Valores conferidos à mão contra as linhas de exemplo.
    expect(relatorio.orcamentosPerdidos.valor).toBe(
      1280_50 + 4800_00 + 2300_00 + 1150_00 + 2950_00 + 6750_00 + 620_00 + 180_00 + 2780_00,
    );
    expect(relatorio.retornosVencidos.valor).toBe(765_00 + 310_00 + 170_00 + 1100_00);
    expect(relatorio.detectadoTotal).toBe(relatorio.orcamentosPerdidos.valor + relatorio.retornosVencidos.valor);
    expect(relatorio.oportunidades).toHaveLength(9 + 4);
  });
});
