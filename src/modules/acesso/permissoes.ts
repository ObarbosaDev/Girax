/**
 * Permissões por papel (RN-91, RN-92 e RN-95 em docs/REGRAS.md).
 *
 * Regra pura, sem banco nem tela. Tudo aqui falha fechado: papel ou ação
 * desconhecidos nunca recebem permissão.
 */

export const PAPEIS = ["dono", "gerente", "consultor", "mecanico"] as const;
export type Papel = (typeof PAPEIS)[number];

export const ACOES = [
  "registrar_veiculo_diagnostico",
  "criar_orcamento",
  "trabalhar_oportunidades",
  "editar_cliente",
  "ver_custos_margem",
  "ver_resultados",
  "gerir_membros",
  "gerir_cobranca",
] as const;
export type Acao = (typeof ACOES)[number];

const TODOS: readonly Papel[] = ["dono", "gerente", "consultor", "mecanico"];
const OPERACAO: readonly Papel[] = ["dono", "gerente", "consultor"];
const GESTAO: readonly Papel[] = ["dono", "gerente"];

/** Quem pode executar cada ação. É a matriz da RN-95. */
const MATRIZ: Record<Acao, readonly Papel[]> = {
  registrar_veiculo_diagnostico: TODOS,
  criar_orcamento: OPERACAO,
  trabalhar_oportunidades: OPERACAO,
  editar_cliente: OPERACAO,
  // RN-54: o mecânico e o consultor não veem custo nem margem.
  ver_custos_margem: GESTAO,
  ver_resultados: GESTAO,
  gerir_membros: GESTAO,
  gerir_cobranca: ["dono"],
};

/** Diz se o papel pode executar a ação. */
export function podeExecutar(papel: Papel, acao: Acao): boolean {
  const permitidos = Object.hasOwn(MATRIZ, acao) ? MATRIZ[acao] : undefined;
  return permitidos?.includes(papel) ?? false;
}

/** Papéis que cada papel pode convidar (RN-92). */
const CONVITES: Record<Papel, readonly Papel[]> = {
  dono: ["dono", "gerente", "consultor", "mecanico"],
  gerente: ["consultor", "mecanico"],
  consultor: [],
  mecanico: [],
};

/** Diz se quem tem o papel `quem` pode convidar alguém para o papel `alvo` (RN-92). */
export function podeConvidar(quem: Papel, alvo: Papel): boolean {
  const permitidos = Object.hasOwn(CONVITES, quem) ? CONVITES[quem] : undefined;
  return permitidos?.includes(alvo) ?? false;
}

/**
 * Diz se um dono pode sair da unidade ou ser rebaixado (RN-91).
 * `donosNaUnidade` é a quantidade de donos antes da mudança. Toda unidade precisa de ao menos um.
 */
export function podeSairDeDono(donosNaUnidade: number): boolean {
  return Number.isInteger(donosNaUnidade) && donosNaUnidade > 1;
}
