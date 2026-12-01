import type { Centavos } from "@/lib/dinheiro";

/** Serviços do exemplo, com o peso de cada um no faturamento (somam 100). */
const SERVICOS: readonly { servico: string; peso: number }[] = [
  { servico: "Freios", peso: 22 },
  { servico: "Suspensão", peso: 19 },
  { servico: "Revisão completa", peso: 18 },
  { servico: "Troca de óleo", peso: 14 },
  { servico: "Ar-condicionado", peso: 11 },
  { servico: "Injeção eletrônica", peso: 9 },
  { servico: "Alinhamento", peso: 7 },
];

export interface Desempenho {
  /** Faturamento diário do mês corrente, do dia 1 até hoje. */
  mes: Centavos[];
  /** Faturamento diário do mês anterior, inteiro. */
  mesAnterior: Centavos[];
  meta: Centavos;
  porServico: { servico: string; valor: Centavos }[];
  funil: { etapa: string; quantidade: number }[];
  ordensPorEtapa: { etapa: string; quantidade: number }[];
  /** Faixa de indicadores no topo, cada um com a série dos últimos 14 dias. */
  indicadores: Indicador[];
  /** Atendimentos por dia da semana (segunda a sábado) e hora (8h às 17h). */
  calor: number[][];
  movimentacoes: Movimentacao[];
}

export type FormatoDoIndicador = "dinheiro" | "inteiro" | "percentual";

export interface Indicador {
  id: string;
  rotulo: string;
  formato: FormatoDoIndicador;
  /** Dinheiro em centavos, inteiro como está, percentual em pontos-base. */
  valor: number;
  anterior: number;
  serie: number[];
}

export type TipoDeMovimentacao = "recebido" | "aprovado" | "entrada" | "pronto";

export interface Movimentacao {
  hora: string;
  tipo: TipoDeMovimentacao;
  placa: string;
  descricao: string;
  valor?: Centavos;
}

export const HORAS_DO_CALOR = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17] as const;
export const DIAS_DO_CALOR = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

/** Gerador pseudoaleatório com semente (mulberry32): o exemplo não muda a cada carregamento. */
function semente(inicio: number): () => number {
  let a = inicio >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Faturamento de cada dia de um mês. Domingo fecha; sábado vale meio dia. Valores em centavos inteiros. */
function mesDeExemplo(ano: number, mes: number, dias: number, aleatorio: () => number): Centavos[] {
  return Array.from({ length: dias }, (_, i) => {
    const diaDaSemana = new Date(Date.UTC(ano, mes, i + 1)).getUTCDay();
    const sorteio = aleatorio();
    if (diaDaSemana === 0) return 0;
    const base = 90_000 + Math.floor(sorteio * 260_000); // de R$ 900 a R$ 3.500
    return Math.round((diaDaSemana === 6 ? base / 2 : base) / 100) * 100;
  });
}

/** Reparte o total entre os serviços pelo peso. A sobra de arredondamento vai para o maior. */
function repartir(total: Centavos): { servico: string; valor: Centavos }[] {
  const partes = SERVICOS.map((s) => ({ servico: s.servico, valor: Math.floor((total * s.peso) / 100) }));
  partes[0].valor += total - partes.reduce((t, p) => t + p.valor, 0);
  return partes.sort((a, b) => b.valor - a.valor);
}

/** Dados de exemplo do painel, determinísticos pela data. Somem quando o financeiro real existir. */
export function gerarDesempenhoDeExemplo(hoje: Date): Desempenho {
  const ano = hoje.getUTCFullYear();
  const mes = hoje.getUTCMonth();
  const aleatorio = semente(ano * 100 + mes);
  const diasDoMesAnterior = new Date(Date.UTC(ano, mes, 0)).getUTCDate();

  const mesAnterior = mesDeExemplo(ano, mes - 1, diasDoMesAnterior, aleatorio);
  // No exemplo, o mês nunca mostra menos de 18 dias: no dia 1 o gráfico ficaria vazio e não demonstraria nada.
  const diasDoMes = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  const corrente = mesDeExemplo(ano, mes, Math.min(diasDoMes, Math.max(hoje.getUTCDate(), 18)), aleatorio);
  const totalDoMes = corrente.reduce((t, v) => t + v, 0);

  const orcados = 120;
  const aprovados = Math.round(orcados * 0.65);
  const executados = Math.round(aprovados * 0.93);
  const recebidos = Math.round(executados * 0.9);

  const ultimos = (v: readonly number[]) => v.slice(-14);
  const serie = (base: number, oscilacao: number) =>
    Array.from({ length: 14 }, () => Math.round(base + (aleatorio() - 0.5) * 2 * oscilacao));
  const faturamentoHoje = corrente[corrente.length - 1] ?? 0;
  const faturamentoOntem = corrente[corrente.length - 2] ?? mesAnterior[mesAnterior.length - 1] ?? 0;

  const indicadores: Indicador[] = [
    { id: "faturamento", rotulo: "Faturamento do dia", formato: "dinheiro", valor: faturamentoHoje, anterior: faturamentoOntem, serie: ultimos(corrente.length >= 14 ? corrente : [...mesAnterior, ...corrente]) },
    { id: "ticket", rotulo: "Ticket médio", formato: "dinheiro", valor: 118_500, anterior: 109_800, serie: serie(114_000, 9_000) },
    { id: "aprovacao", rotulo: "Taxa de aprovação", formato: "percentual", valor: 6_500, anterior: 6_100, serie: serie(6_300, 500) },
    { id: "abertas", rotulo: "Ordens em aberto", formato: "inteiro", valor: 19, anterior: 22, serie: serie(20, 4) },
    { id: "retornos", rotulo: "Retornos vencidos", formato: "inteiro", valor: 38, anterior: 33, serie: serie(35, 5) },
    { id: "ocupacao", rotulo: "Ocupação da agenda", formato: "percentual", valor: 7_800, anterior: 7_400, serie: serie(7_600, 600) },
  ];

  const calor = DIAS_DO_CALOR.map((_, d) =>
    HORAS_DO_CALOR.map((h) => {
      const pico = h === 9 || h === 10 || h === 14 || h === 15 ? 5 : 2;
      return d === 5 && h > 12 ? 0 : Math.floor(aleatorio() * pico) + (h === 12 ? 0 : 1);
    }),
  );

  const movimentacoes: Movimentacao[] = [
    { hora: "17:42", tipo: "recebido", placa: "RTY7U89", descricao: "Suspensão dianteira", valor: 480_000 },
    { hora: "17:15", tipo: "pronto", placa: "GHJ8K12", descricao: "Embreagem completa" },
    { hora: "16:50", tipo: "aprovado", placa: "KLM8N90", descricao: "Freios traseiros", valor: 135_000 },
    { hora: "16:20", tipo: "entrada", placa: "UIO1P23", descricao: "Revisão dos 60 mil km" },
    { hora: "15:48", tipo: "recebido", placa: "QWE4R56", descricao: "Troca de óleo e filtros", valor: 62_000 },
    { hora: "15:10", tipo: "aprovado", placa: "ASD5F67", descricao: "Ar-condicionado", valor: 94_500 },
    { hora: "14:36", tipo: "entrada", placa: "ZXC6V78", descricao: "Barulho na direção" },
    { hora: "13:58", tipo: "pronto", placa: "BNM7L89", descricao: "Alinhamento e balanceamento" },
    { hora: "11:24", tipo: "recebido", placa: "PLM8K90", descricao: "Injeção eletrônica", valor: 215_000 },
    { hora: "10:05", tipo: "aprovado", placa: "OKN9J01", descricao: "Amortecedores", valor: 310_000 },
  ];

  return {
    indicadores,
    calor,
    movimentacoes,
    mes: corrente,
    mesAnterior,
    meta: 4_500_000,
    porServico: repartir(totalDoMes),
    funil: [
      { etapa: "Orçados", quantidade: orcados },
      { etapa: "Aprovados", quantidade: aprovados },
      { etapa: "Executados", quantidade: executados },
      { etapa: "Recebidos", quantidade: recebidos },
    ],
    ordensPorEtapa: [
      { etapa: "Aguardando", quantidade: 4 },
      { etapa: "Em execução", quantidade: 7 },
      { etapa: "Aguardando peça", quantidade: 3 },
      { etapa: "Pronto", quantidade: 5 },
    ],
  };
}

/** Soma corrida: o faturamento acumulado dia a dia. */
export function acumular(valores: readonly number[]): number[] {
  let soma = 0;
  return valores.map((v) => (soma += v));
}

/** Variação percentual em pontos-base (100 = 1%). `null` quando não há base para comparar. */
export function variacaoEmPontosBase(atual: number, anterior: number): number | null {
  if (anterior === 0) return null;
  return Math.round(((atual - anterior) * 10_000) / anterior);
}

/** Quanto da etapa anterior chegou nesta, em pontos-base. `null` se a etapa anterior é zero. */
export function taxaEntreEtapas(etapa: number, anterior: number): number | null {
  if (anterior === 0) return null;
  return Math.round((etapa * 10_000) / anterior);
}

/** Caminho SVG de uma linha. O eixo Y é invertido: o maior valor fica no topo. */
export function caminhoDaLinha(
  valores: readonly number[],
  { largura, altura, maximo }: { largura: number; altura: number; maximo: number },
): string {
  if (valores.length === 0) return "";
  const x = (i: number) => (valores.length === 1 ? 0 : (i * largura) / (valores.length - 1));
  const y = (v: number) => (valores.length === 1 ? altura / 2 : maximo === 0 ? altura : altura - (v * altura) / maximo);
  return valores.map((v, i) => `${i === 0 ? "M" : "L"}${+x(i).toFixed(2)} ${+y(v).toFixed(2)}`).join("");
}
