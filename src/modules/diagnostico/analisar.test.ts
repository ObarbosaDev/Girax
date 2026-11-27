import { describe, expect, it } from "vitest";
import { DIAS_PARA_RETORNO, DIAS_DE_VALIDADE_DO_ORCAMENTO, analisar, dataDeHoje } from "./analisar";
import type { Orcamento } from "./importar";

const HOJE = new Date("2026-11-27T00:00:00.000Z");
const MS_DIA = 24 * 60 * 60 * 1000;

/** Data que fica `dias` antes de hoje. */
const haDias = (dias: number) => new Date(HOJE.getTime() - dias * MS_DIA);

let proxima = 2;
/** Fábrica de linhas do arquivo, com valores neutros. */
function o(parcial: Partial<Orcamento> & Pick<Orcamento, "status">): Orcamento {
  return {
    linha: proxima++,
    data: haDias(30),
    placa: "ABC1D23",
    valor: 100_00,
    duplicada: false,
    ...parcial,
  };
}

const rodar = (linhas: Orcamento[]) => analisar(linhas, { hoje: HOJE });

describe("RN-86 · orçamento perdido", () => {
  it("o orçamento recusado conta como perdido", () => {
    const r = rodar([o({ status: "recusado", valor: 500_00 })]);
    expect(r.orcamentosPerdidos).toEqual({ quantidade: 1, valor: 500_00 });
    expect(r.detectadoTotal).toBe(500_00);
    expect(r.oportunidades[0]).toMatchObject({ tipo: "orcamento_perdido", motivo: "recusado" });
  });

  it("o orçamento aprovado nunca conta como perdido", () => {
    const r = rodar([o({ status: "aprovado", valor: 900_00 })]);
    expect(r.orcamentosPerdidos.valor).toBe(0);
    expect(r.detectadoTotal).toBe(0);
  });

  it("pendente há mais de 15 dias expira e conta como perdido", () => {
    expect(DIAS_DE_VALIDADE_DO_ORCAMENTO).toBe(15);
    const r = rodar([o({ status: "pendente", data: haDias(16), valor: 300_00 })]);
    expect(r.orcamentosPerdidos).toEqual({ quantidade: 1, valor: 300_00 });
    expect(r.oportunidades[0].motivo).toBe("expirado");
  });

  it("pendente com exatamente 15 dias ainda está em aberto", () => {
    const r = rodar([o({ status: "pendente", data: haDias(15), valor: 300_00 })]);
    expect(r.orcamentosPerdidos.valor).toBe(0);
    expect(r.emAberto).toEqual({ quantidade: 1, valor: 300_00 });
    expect(r.detectadoTotal).toBe(0);
  });

  it("pendente com data no futuro fica em aberto", () => {
    const r = rodar([o({ status: "pendente", data: haDias(-3) })]);
    expect(r.emAberto.quantidade).toBe(1);
    expect(r.detectadoTotal).toBe(0);
  });

  it("registra a idade do orçamento em dias", () => {
    const r = rodar([o({ status: "recusado", data: haDias(42) })]);
    expect(r.oportunidades[0].idadeEmDias).toBe(42);
  });
});

describe("RN-87 · não conta o que já foi recuperado", () => {
  it("um aprovado posterior do mesmo veículo cancela o perdido (sem coluna de serviço)", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(60), valor: 500_00 }),
      o({ status: "aprovado", data: haDias(10), valor: 480_00 }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(0);
  });

  it("um aprovado no mesmo dia NÃO cancela: o cliente aprovou uma coisa e recusou outra", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(60), valor: 2780_00 }),
      o({ status: "aprovado", data: haDias(60), valor: 350_00 }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(2780_00);
  });

  it("um aprovado anterior não cancela", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(90), valor: 350_00 }),
      o({ status: "recusado", data: haDias(60), valor: 500_00 }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(500_00);
  });

  it("com serviço, só o mesmo serviço cancela", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(60), valor: 500_00, servico: "Freios" }),
      o({ status: "aprovado", data: haDias(10), valor: 150_00, servico: "Troca de óleo" }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(500_00);
  });

  it("com serviço igual, ignorando acento e caixa, cancela", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(60), valor: 500_00, servico: "Suspensão" }),
      o({ status: "aprovado", data: haDias(10), valor: 480_00, servico: "SUSPENSAO" }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(0);
  });

  it("o aprovado de outro veículo não cancela", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(60), valor: 500_00, placa: "ABC1D23" }),
      o({ status: "aprovado", data: haDias(10), valor: 480_00, placa: "XYZ9K87" }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(500_00);
  });
});

describe("RN-88 · retorno vencido", () => {
  it("o último serviço há mais de 180 dias gera retorno vencido, com valor estimado", () => {
    expect(DIAS_PARA_RETORNO).toBe(180);
    const r = rodar([o({ status: "aprovado", data: haDias(181), valor: 350_00 })]);
    expect(r.retornosVencidos).toEqual({ quantidade: 1, valor: 350_00 });
    expect(r.oportunidades[0]).toMatchObject({
      tipo: "retorno_vencido",
      motivo: "revisao_vencida",
      estimativa: true,
      valor: 350_00,
    });
  });

  it("com exatamente 180 dias ainda não venceu", () => {
    const r = rodar([o({ status: "aprovado", data: haDias(180), valor: 350_00 })]);
    expect(r.retornosVencidos.quantidade).toBe(0);
  });

  it("a idade é contada a partir do ÚLTIMO serviço aprovado", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(400), valor: 350_00 }),
      o({ status: "aprovado", data: haDias(20), valor: 350_00 }),
    ]);
    expect(r.retornosVencidos.quantidade).toBe(0);
  });

  it("o valor estimado é a mediana dos aprovados do veículo (quantidade ímpar)", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(400), valor: 100_00 }),
      o({ status: "aprovado", data: haDias(300), valor: 900_00 }),
      o({ status: "aprovado", data: haDias(200), valor: 300_00 }),
    ]);
    expect(r.retornosVencidos.valor).toBe(300_00);
  });

  it("a mediana de quantidade par é a média dos dois do meio", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(400), valor: 200_00 }),
      o({ status: "aprovado", data: haDias(300), valor: 400_00 }),
    ]);
    expect(r.retornosVencidos.valor).toBe(300_00);
  });

  it("um valor fora da curva não distorce a estimativa", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(500), valor: 200_00 }),
      o({ status: "aprovado", data: haDias(400), valor: 250_00 }),
      o({ status: "aprovado", data: haDias(300), valor: 20000_00 }),
    ]);
    expect(r.retornosVencidos.valor).toBe(250_00);
  });

  it("não sugere retorno enquanto há orçamento em aberto do mesmo veículo", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(300), valor: 350_00 }),
      o({ status: "pendente", data: haDias(5), valor: 800_00 }),
    ]);
    expect(r.retornosVencidos.quantidade).toBe(0);
  });

  it("recusado ou pendente sozinhos não geram retorno", () => {
    const r = rodar([o({ status: "recusado", data: haDias(400) }), o({ status: "pendente", data: haDias(400) })]);
    expect(r.retornosVencidos.quantidade).toBe(0);
  });
});

describe("RN-89 · sem dupla contagem", () => {
  it("um veículo com orçamento perdido contado não entra também como retorno vencido", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(400), valor: 350_00 }),
      o({ status: "recusado", data: haDias(250), valor: 1200_00 }),
    ]);
    expect(r.orcamentosPerdidos.valor).toBe(1200_00);
    expect(r.retornosVencidos.quantidade).toBe(0);
    expect(r.detectadoTotal).toBe(1200_00);
  });

  it("o perdido que foi recuperado não bloqueia o retorno, mas o aprovado recente o impede", () => {
    const r = rodar([
      o({ status: "recusado", data: haDias(300), valor: 500_00 }),
      o({ status: "aprovado", data: haDias(10), valor: 480_00 }),
    ]);
    expect(r.detectadoTotal).toBe(0);
  });

  it("o detectado é sempre a soma exata das oportunidades", () => {
    const r = rodar([
      o({ status: "recusado", placa: "AAA1A11", valor: 111_11 }),
      o({ status: "pendente", placa: "BBB2B22", data: haDias(40), valor: 222_22 }),
      o({ status: "aprovado", placa: "CCC3C33", data: haDias(300), valor: 333_33 }),
    ]);
    const soma = r.oportunidades.reduce((t, op) => t + op.valor, 0);
    expect(r.detectadoTotal).toBe(soma);
    expect(r.detectadoTotal).toBe(111_11 + 222_22 + 333_33);
    expect(r.orcamentosPerdidos.valor + r.retornosVencidos.valor).toBe(r.detectadoTotal);
  });
});

describe("RN-81 · duplicadas ficam fora do cálculo", () => {
  it("ignora a linha duplicada e informa quantas ignorou", () => {
    const r = rodar([
      o({ status: "recusado", valor: 500_00 }),
      o({ status: "recusado", valor: 500_00, duplicada: true }),
    ]);
    expect(r.orcamentosPerdidos).toEqual({ quantidade: 1, valor: 500_00 });
    expect(r.duplicadasIgnoradas).toBe(1);
  });
});

describe("RN-22 · com contato e sem contato", () => {
  it("separa o detectado pelo cliente ter telefone válido", () => {
    const r = rodar([
      o({ status: "recusado", placa: "AAA1A11", valor: 400_00, telefone: "(27) 99876-5432" }),
      o({ status: "recusado", placa: "BBB2B22", valor: 600_00 }),
      o({ status: "recusado", placa: "CCC3C33", valor: 100_00, telefone: "123" }),
    ]);
    expect(r.comContato).toBe(400_00);
    expect(r.semContato).toBe(700_00);
    expect(r.comContato + r.semContato).toBe(r.detectadoTotal);
  });

  it("o retorno herda o telefone do último serviço do veículo", () => {
    const r = rodar([
      o({ status: "aprovado", data: haDias(400), valor: 350_00, cliente: "Maria", telefone: "(27) 99876-5432" }),
    ]);
    expect(r.oportunidades[0]).toMatchObject({ cliente: "Maria", temContato: true });
  });
});

describe("indicadores", () => {
  it("taxa de aprovação em pontos-base sobre aprovados, recusados e expirados", () => {
    const r = rodar([
      o({ status: "aprovado", placa: "AAA1A11", data: haDias(5) }),
      o({ status: "aprovado", placa: "BBB2B22", data: haDias(5) }),
      o({ status: "aprovado", placa: "CCC3C33", data: haDias(5) }),
      o({ status: "recusado", placa: "DDD4D44", data: haDias(5) }),
    ]);
    expect(r.taxaDeAprovacao).toBe(7500);
  });

  it("os orçamentos em aberto não entram na taxa", () => {
    const r = rodar([
      o({ status: "aprovado", placa: "AAA1A11", data: haDias(5) }),
      o({ status: "pendente", placa: "BBB2B22", data: haDias(3) }),
    ]);
    expect(r.taxaDeAprovacao).toBe(10000);
  });

  it("o pendente expirado entra na taxa como não aprovado", () => {
    const r = rodar([
      o({ status: "aprovado", placa: "AAA1A11", data: haDias(5) }),
      o({ status: "pendente", placa: "BBB2B22", data: haDias(40) }),
    ]);
    expect(r.taxaDeAprovacao).toBe(5000);
  });

  it("taxa é nula quando não há orçamento decidido (nunca chuta)", () => {
    expect(rodar([o({ status: "pendente", data: haDias(2) })]).taxaDeAprovacao).toBeNull();
    expect(rodar([]).taxaDeAprovacao).toBeNull();
  });

  it("soma o que foi aprovado", () => {
    const r = rodar([
      o({ status: "aprovado", placa: "AAA1A11", valor: 100_00, data: haDias(5) }),
      o({ status: "aprovado", placa: "BBB2B22", valor: 250_50, data: haDias(5) }),
    ]);
    expect(r.aprovados).toEqual({ quantidade: 2, valor: 350_50 });
  });

  it("informa o período coberto pelo arquivo", () => {
    const r = rodar([o({ status: "aprovado", data: haDias(100) }), o({ status: "aprovado", data: haDias(10), placa: "XYZ9K87" })]);
    expect(r.periodo?.inicio.toISOString()).toBe(haDias(100).toISOString());
    expect(r.periodo?.fim.toISOString()).toBe(haDias(10).toISOString());
  });
});

describe("ordenação e casos de borda", () => {
  it("lista as oportunidades da maior para a menor", () => {
    const r = rodar([
      o({ status: "recusado", placa: "AAA1A11", valor: 100_00 }),
      o({ status: "recusado", placa: "BBB2B22", valor: 900_00 }),
      o({ status: "recusado", placa: "CCC3C33", valor: 500_00 }),
    ]);
    expect(r.oportunidades.map((op) => op.valor)).toEqual([900_00, 500_00, 100_00]);
  });

  it("no empate, a mais antiga vem primeiro", () => {
    const r = rodar([
      o({ status: "recusado", placa: "AAA1A11", valor: 100_00, data: haDias(10) }),
      o({ status: "recusado", placa: "BBB2B22", valor: 100_00, data: haDias(90) }),
    ]);
    expect(r.oportunidades.map((op) => op.placa)).toEqual(["BBB2B22", "AAA1A11"]);
  });

  it("arquivo sem linhas devolve um relatório zerado", () => {
    const r = rodar([]);
    expect(r.detectadoTotal).toBe(0);
    expect(r.oportunidades).toEqual([]);
    expect(r.periodo).toBeNull();
    expect(r.linhasAnalisadas).toBe(0);
  });

  it("todos os valores são inteiros em centavos", () => {
    const r = rodar([
      o({ status: "recusado", valor: 333_33 }),
      o({ status: "aprovado", placa: "XYZ9K87", data: haDias(300), valor: 100_01 }),
      o({ status: "aprovado", placa: "XYZ9K87", data: haDias(310), valor: 100_02 }),
    ]);
    for (const v of [r.detectadoTotal, r.comContato, r.semContato, r.orcamentosPerdidos.valor, r.retornosVencidos.valor]) {
      expect(Number.isSafeInteger(v)).toBe(true);
    }
  });

  it("não altera a lista recebida", () => {
    const entrada = [o({ status: "recusado", valor: 500_00 }), o({ status: "aprovado", placa: "XYZ9K87" })];
    const copia = JSON.stringify(entrada);
    rodar(entrada);
    expect(JSON.stringify(entrada)).toBe(copia);
  });
});

describe("dataDeHoje", () => {
  it("usa a data local e devolve meia-noite UTC", () => {
    const agora = new Date(2026, 10, 27, 23, 59, 59); // 27/11/2026 no relógio local
    expect(dataDeHoje(agora).toISOString()).toBe("2026-11-27T00:00:00.000Z");
  });
});
