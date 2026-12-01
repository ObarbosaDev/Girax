import { cn } from "@/lib/utils";

/**
 * Letras de GIRAX desenhadas por código: traço uniforme de 14, cantos chanfrados e topos retos, como letras
 * estampadas numa chapa. Largura total 302, altura 100. Cada letra é uma linha de centro com `stroke`, então o
 * peso é igual em todas e o desenho escala sem perder a forma.
 */
const LETRAS = {
  G: "M53 22 L53 15 L46 8 L14 8 L7 15 L7 85 L14 92 L46 92 L53 85 L53 52 L30 52",
  I: "M7 8 L7 92",
  R: "M7 92 L7 8 L46 8 L53 15 L53 39 L46 46 L7 46 M30 46 L54 92",
  A: "M6 92 L22 8 L38 8 L54 92 M16 68 L44 68",
  X1: "M7 8 L53 92",
  X2: "M53 8 L7 92",
} as const;

const POSICAO = { G: 0, I: 72, R: 98, A: 170, X: 242 } as const;

export const LARGURA_DA_PALAVRA = 302;

/** As cinco letras como grupo SVG, sem o elemento `svg`, para compor a palavra dentro de outros desenhos (a placa). */
export function GrupoDeLetras({ agulha = false }: { agulha?: boolean }) {
  return (
    <g fill="none" strokeWidth="14" strokeLinejoin="miter" strokeLinecap="butt">
      <g stroke="currentColor">
        <path d={LETRAS.G} transform={`translate(${POSICAO.G} 0)`} />
        <path d={LETRAS.I} transform={`translate(${POSICAO.I} 0)`} />
        <path d={LETRAS.R} transform={`translate(${POSICAO.R} 0)`} />
        <path d={LETRAS.A} transform={`translate(${POSICAO.A} 0)`} />
        <path d={LETRAS.X1} transform={`translate(${POSICAO.X} 0)`} />
      </g>
      <path d={LETRAS.X2} transform={`translate(${POSICAO.X} 0)`} className={agulha ? "stroke-acento" : undefined} stroke={agulha ? undefined : "currentColor"} />
    </g>
  );
}

/** A palavra inteira. `agulha` pinta uma das diagonais do X em dourado: o ponteiro que cruza a palavra. */
export function PalavraGirax({ agulha = false, className, titulo }: { agulha?: boolean; className?: string; titulo?: string }) {
  return (
    <svg
      viewBox="0 0 302 100"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <GrupoDeLetras agulha={agulha} />
    </svg>
  );
}
