import { normalizar } from "@/modules/diagnostico/texto";

/** Ícones de peça e serviço. Todos existem em `@/components/ui/icone`. */
export type IconeDeServico =
  | "disco"
  | "pneu"
  | "amortecedor"
  | "gota"
  | "filtro"
  | "bateria"
  | "vela"
  | "pistao"
  | "engrenagem"
  | "correia"
  | "escapamento"
  | "combustivel"
  | "chave"
  | "carro-lado";

/**
 * Ordem importa: a primeira regra que casar vence. "Troca de óleo e filtros" é óleo, não filtro,
 * e "freios e pneus" é freio.
 */
const REGRAS: readonly (readonly [RegExp, IconeDeServico])[] = [
  [/\b(freio|freios|pastilha|pastilhas|disco|discos)\b/, "disco"],
  [/\b(pneu|pneus|roda|rodas|alinhamento|balanceamento|geometria)\b/, "pneu"],
  [/\b(suspensao|amortecedor|amortecedores|mola|molas|bandeja|pivo|batente)\b/, "amortecedor"],
  [/\b(oleo|lubrificante)\b/, "gota"],
  [/\b(filtro|filtros)\b/, "filtro"],
  [/\b(bateria|baterias)\b/, "bateria"],
  [/\b(vela|velas|ignicao|bobina)\b/, "vela"],
  [/\b(embreagem|cambio|transmissao)\b/, "engrenagem"],
  [/\b(correia|correias|tensor)\b/, "correia"],
  [/\b(motor|pistao|junta|cabecote|retifica)\b/, "pistao"],
  [/\b(escapamento|catalisador|silencioso)\b/, "escapamento"],
  [/\b(combustivel|injecao|injetor|bico|bicos)\b/, "combustivel"],
  [/\b(revisao|diagnostico|inspecao|manutencao)\b/, "chave"],
];

/** Escolhe o ícone da peça a partir do texto do serviço. Sem correspondência, devolve o carro. */
export function iconeDoServico(servico: string | undefined): IconeDeServico {
  const texto = normalizar(servico ?? "");
  for (const [regra, icone] of REGRAS) {
    if (regra.test(texto)) return icone;
  }
  return "carro-lado";
}
