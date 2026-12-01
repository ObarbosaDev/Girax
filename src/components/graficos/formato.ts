import { formatar, formatarPontosBase } from "@/lib/dinheiro";
import type { FormatoDoIndicador } from "@/modules/painel/desempenho";

const decimal = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

/** Dinheiro curto para eixos de gráfico: R$ 900, R$ 3,5 mil, R$ 1,2 mi. Recebe centavos. */
export function dinheiroCompacto(centavos: number): string {
  const reais = centavos / 100;
  const abs = Math.abs(reais);
  if (abs >= 1_000_000) return `R$ ${decimal(reais / 1_000_000)} mi`;
  if (abs >= 1_000) return `R$ ${decimal(reais / 1_000)} mil`;
  return `R$ ${Math.round(reais).toLocaleString("pt-BR")}`;
}

/** Valor de um indicador no formato dele. */
export function valorDoIndicador(valor: number, formato: FormatoDoIndicador): string {
  if (formato === "dinheiro") return formatar(valor);
  if (formato === "percentual") return formatarPontosBase(valor);
  return valor.toLocaleString("pt-BR");
}

/** Variação em pontos-base com sinal explícito: +8,2%, -3,0%. */
export function variacaoComSinal(pontosBase: number | null): string {
  if (pontosBase === null) return "sem base";
  const texto = formatarPontosBase(Math.abs(pontosBase));
  return `${pontosBase > 0 ? "+" : pontosBase < 0 ? "-" : ""}${texto}`;
}
