import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Logo da Girax: o G de lâminas. O G é a moldura (topo varrido, haste solta, base em três lâminas separadas por
 * frestas e esporão) e IRAX mora dentro da boca do G, na fonte condensada pesada da marca. Lê-se GIRAX de uma vez.
 * Desenhado em pé e inclinado depois. Desenho próprio.
 *
 * Duas formas: `LogoLaminas` (o G com IRAX dentro) e `SimboloLaminas` (só a moldura, para ícones pequenos).
 */
const INCLINACAO = 24;

export type TomDasLaminas = "mono" | "ouro";

/** As lâminas do G. O esporão leva o dourado quando o tom é "ouro". */
function Moldura({ tom }: { tom: TomDasLaminas }) {
  const destaque = tom === "ouro" ? "fill-acento" : "fill-current";
  return (
    <>
      <path d="M84 0 H340 V30 H6 Q10 0 84 0 Z" className="fill-current" />
      <path d="M0 38 H44 V104 H0 Z" className="fill-current" />
      <path d="M50 110 H152 V136 H50 Q0 136 0 110 Z" className="fill-current" />
      <path d="M160 110 H226 V136 H160 Z" className="fill-current" />
      <path d="M234 110 H270 V136 H234 Z" className="fill-current" />
      <path d="M304 74 H340 V136 H304 Z" className={destaque} />
      <path d="M262 74 H340 V98 H262 Z" className={destaque} />
    </>
  );
}

/** O logo completo: o G e IRAX dentro dele. */
export function LogoLaminas({ className, titulo, tom = "ouro" }: { className?: string; titulo?: string; tom?: TomDasLaminas }) {
  return (
    <svg
      viewBox="0 0 432 150"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <g transform={`translate(62 4) skewX(${-INCLINACAO})`}>
        <Moldura tom={tom} />
        <text x="70" y="97" fontFamily="var(--fonte-display), sans-serif" fontWeight={900} fontSize="72" letterSpacing="8" className="fill-current">
          IRAX
        </text>
      </g>
    </svg>
  );
}

/** Só a moldura do G, sem o nome: para ícone de aba, avatar e cabeçalho do celular. */
export function SimboloLaminas({ className, titulo, tom = "ouro", style }: { className?: string; titulo?: string; tom?: TomDasLaminas; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 404 146"
      style={style}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <g transform={`translate(62 4) skewX(${-INCLINACAO})`}>
        <Moldura tom={tom} />
      </g>
    </svg>
  );
}
