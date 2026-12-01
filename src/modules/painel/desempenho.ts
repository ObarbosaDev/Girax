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
}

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
  const corrente = mesDeExemplo(ano, mes, hoje.getUTCDate(), aleatorio);
  const totalDoMes = corrente.reduce((t, v) => t + v, 0);

  const orcados = 120;
  const aprovados = Math.round(orcados * 0.65);
  const executados = Math.round(aprovados * 0.93);
  const recebidos = Math.round(executados * 0.9);

  return {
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
