import { somar, type Centavos } from "@/lib/dinheiro";
import type { Orcamento } from "./importar";
import { telefoneValido } from "./linha";
import { normalizar } from "./texto";

/** RN-12 e RN-86: um orçamento pendente vale por 15 dias. */
export const DIAS_DE_VALIDADE_DO_ORCAMENTO = 15;
/** RN-88: o retorno vence 180 dias depois do último serviço aprovado. */
export const DIAS_PARA_RETORNO = 180;

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export interface ParametrosDaAnalise {
  /** Data de referência, em meia-noite UTC. Use `dataDeHoje()`. */
  hoje: Date;
  diasDeValidade?: number;
  diasParaRetorno?: number;
}

export type TipoDaOportunidade = "orcamento_perdido" | "retorno_vencido";
export type MotivoDaOportunidade = "recusado" | "expirado" | "revisao_vencida";

export interface Oportunidade {
  tipo: TipoDaOportunidade;
  motivo: MotivoDaOportunidade;
  placa: string;
  cliente?: string;
  telefone?: string;
  servico?: string;
  valor: Centavos;
  /** RN-88: verdadeiro quando o valor é uma estimativa, e não um orçamento real. */
  estimativa: boolean;
  idadeEmDias: number;
  /** RN-22: o cliente tem um telefone válido. */
  temContato: boolean;
  /** Linha do arquivo de origem. */
  linha: number;
}

export interface Contagem {
  quantidade: number;
  valor: Centavos;
}

export interface Relatorio {
  /** RN-02: valor DETECTADO. Nunca é promessa de receita. */
  detectadoTotal: Centavos;
  orcamentosPerdidos: Contagem;
  retornosVencidos: Contagem;
  /** RN-22: parte do detectado que tem canal de contato. */
  comContato: Centavos;
  semContato: Centavos;
  /** Orçamentos pendentes ainda dentro da validade. Não contam como perdidos. */
  emAberto: Contagem;
  aprovados: Contagem;
  /** Aprovados sobre aprovados, recusados e expirados, em pontos-base. `null` se não há base. */
  taxaDeAprovacao: number | null;
  periodo: { inicio: Date; fim: Date } | null;
  linhasAnalisadas: number;
  duplicadasIgnoradas: number;
  /** Da maior para a menor. */
  oportunidades: Oportunidade[];
}

/** Data de hoje pelo relógio local, como meia-noite UTC. */
export function dataDeHoje(agora: Date = new Date()): Date {
  return new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()));
}

const diasEntre = (de: Date, ate: Date): number => Math.floor((ate.getTime() - de.getTime()) / MS_POR_DIA);

/** Mediana de valores inteiros. Em quantidade par, a média dos dois do meio, arredondada. */
function mediana(valores: readonly Centavos[]): Centavos {
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 1 ? ordenados[meio] : Math.round((ordenados[meio - 1] + ordenados[meio]) / 2);
}

const contar = (itens: readonly { valor: Centavos }[]): Contagem => ({
  quantidade: itens.length,
  valor: somar(...itens.map((i) => i.valor)),
});

/**
 * Calcula o relatório de dinheiro detectado (RN-86 a RN-89).
 * Regra pura: não grava nem envia nada (RN-83). O erro, quando existe, é sempre para baixo.
 */
export function analisar(linhas: readonly Orcamento[], parametros: ParametrosDaAnalise): Relatorio {
  const validade = parametros.diasDeValidade ?? DIAS_DE_VALIDADE_DO_ORCAMENTO;
  const diasRetorno = parametros.diasParaRetorno ?? DIAS_PARA_RETORNO;
  const { hoje } = parametros;

  const usadas = linhas.filter((l) => !l.duplicada);
  const duplicadasIgnoradas = linhas.length - usadas.length;

  const aprovados = usadas.filter((l) => l.status === "aprovado");
  const recusados = usadas.filter((l) => l.status === "recusado");
  const pendentes = usadas.filter((l) => l.status === "pendente");
  const expirados = pendentes.filter((l) => diasEntre(l.data, hoje) > validade);
  const emAberto = pendentes.filter((l) => diasEntre(l.data, hoje) <= validade);

  // RN-87: um aprovado posterior, do mesmo veículo (e do mesmo serviço, se houver), já recuperou o item.
  const foiRecuperado = (perdido: Orcamento): boolean =>
    aprovados.some(
      (a) =>
        a.placa === perdido.placa &&
        a.data.getTime() > perdido.data.getTime() &&
        (!perdido.servico || !a.servico || normalizar(a.servico) === normalizar(perdido.servico)),
    );

  const oportunidades: Oportunidade[] = [];
  const placasComPerdido = new Set<string>();

  for (const [lista, motivo] of [
    [recusados, "recusado"],
    [expirados, "expirado"],
  ] as const) {
    for (const item of lista) {
      if (foiRecuperado(item)) continue;
      placasComPerdido.add(item.placa);
      oportunidades.push({
        tipo: "orcamento_perdido",
        motivo,
        placa: item.placa,
        cliente: item.cliente,
        telefone: item.telefone,
        servico: item.servico,
        valor: item.valor,
        estimativa: false,
        idadeEmDias: diasEntre(item.data, hoje),
        temContato: telefoneValido(item.telefone),
        linha: item.linha,
      });
    }
  }

  // RN-88 e RN-89: retorno vencido, uma vez por veículo, sem dupla contagem.
  const placasEmAberto = new Set(emAberto.map((l) => l.placa));
  const aprovadosPorPlaca = new Map<string, Orcamento[]>();
  for (const a of aprovados) {
    aprovadosPorPlaca.set(a.placa, [...(aprovadosPorPlaca.get(a.placa) ?? []), a]);
  }

  for (const [placa, servicos] of aprovadosPorPlaca) {
    if (placasComPerdido.has(placa) || placasEmAberto.has(placa)) continue;
    const ultimo = servicos.reduce((a, b) => (b.data.getTime() > a.data.getTime() ? b : a));
    const idade = diasEntre(ultimo.data, hoje);
    if (idade <= diasRetorno) continue;

    const maisRecentes = [...servicos].sort((a, b) => b.data.getTime() - a.data.getTime());
    const cliente = maisRecentes.find((s) => s.cliente)?.cliente;
    const telefone = maisRecentes.find((s) => s.telefone)?.telefone;
    oportunidades.push({
      tipo: "retorno_vencido",
      motivo: "revisao_vencida",
      placa,
      cliente,
      telefone,
      valor: mediana(servicos.map((s) => s.valor)),
      estimativa: true,
      idadeEmDias: idade,
      temContato: telefoneValido(telefone),
      linha: ultimo.linha,
    });
  }

  oportunidades.sort(
    (a, b) => b.valor - a.valor || b.idadeEmDias - a.idadeEmDias || a.placa.localeCompare(b.placa),
  );

  const perdidos = oportunidades.filter((o) => o.tipo === "orcamento_perdido");
  const retornos = oportunidades.filter((o) => o.tipo === "retorno_vencido");
  const decididos = aprovados.length + recusados.length + expirados.length;

  const datas = usadas.map((l) => l.data.getTime());

  return {
    detectadoTotal: somar(...oportunidades.map((o) => o.valor)),
    orcamentosPerdidos: contar(perdidos),
    retornosVencidos: contar(retornos),
    comContato: somar(...oportunidades.filter((o) => o.temContato).map((o) => o.valor)),
    semContato: somar(...oportunidades.filter((o) => !o.temContato).map((o) => o.valor)),
    emAberto: contar(emAberto),
    aprovados: contar(aprovados),
    taxaDeAprovacao: decididos === 0 ? null : Math.round((aprovados.length * 10_000) / decididos),
    periodo: datas.length === 0 ? null : { inicio: new Date(Math.min(...datas)), fim: new Date(Math.max(...datas)) },
    linhasAnalisadas: usadas.length,
    duplicadasIgnoradas,
    oportunidades,
  };
}
