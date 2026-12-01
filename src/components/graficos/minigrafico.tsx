import { caminhoDaLinha } from "@/modules/painel/desempenho";
import { cn } from "@/lib/utils";

/**
 * Linha pequena, sem eixos, para caber dentro de um indicador. Dourado quando a série fechou acima do começo,
 * prata quando fechou abaixo. A direção também vem do número ao lado, nunca só da cor.
 */
export function Minigrafico({ valores, className }: { valores: readonly number[]; className?: string }) {
  const largura = 120;
  const altura = 32;
  const minimo = Math.min(...valores);
  const normalizados = valores.map((v) => v - minimo);
  const maximo = Math.max(...normalizados, 1);
  const subiu = (valores.at(-1) ?? 0) >= (valores[0] ?? 0);
  return (
    <svg viewBox={`0 0 ${largura} ${altura}`} className={cn("h-4 w-full", className)} preserveAspectRatio="none" aria-hidden="true">
      <path
        d={caminhoDaLinha(normalizados, { largura, altura: altura - 4, maximo })}
        transform="translate(0 2)"
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={subiu ? "stroke-acento" : "stroke-tinta-fraca"}
      />
    </svg>
  );
}
