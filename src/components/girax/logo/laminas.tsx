import { cn } from "@/lib/utils";

/**
 * G de lâminas: o G é a moldura (topo varrido, haste solta, base em três lâminas separadas por frestas e esporão) e
 * IRAX mora dentro da boca do G, na fonte condensada pesada da marca. Lê-se GIRAX de uma vez.
 * Desenhado em pé e inclinado depois. Desenho próprio: usa a ideia de lâminas e frestas, não a forma de marca nenhuma.
 */
const INCLINACAO = 24;

export type TomDasLaminas = "mono" | "ouro";

export function LogoLaminas({ className, titulo, tom = "mono" }: { className?: string; titulo?: string; tom?: TomDasLaminas }) {
  const destaque = tom === "ouro" ? "fill-acento" : "fill-current";
  return (
    <svg
      viewBox="0 0 432 150"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <g transform={`translate(62 4) skewX(${-INCLINACAO})`}>
        {/* topo varrido */}
        <path d="M84 0 H340 V30 H6 Q10 0 84 0 Z" className="fill-current" />
        {/* haste solta */}
        <path d="M0 38 H44 V104 H0 Z" className="fill-current" />
        {/* base em três lâminas separadas por frestas */}
        <path d="M50 110 H152 V136 H50 Q0 136 0 110 Z" className="fill-current" transform="translate(0 0)" />
        <path d="M160 110 H226 V136 H160 Z" className="fill-current" />
        <path d="M234 110 H270 V136 H234 Z" className="fill-current" />
        {/* esporão do G */}
        <path d="M304 74 H340 V136 H304 Z" className={destaque} />
        <path d="M262 74 H340 V98 H262 Z" className={destaque} />
        {/* IRAX dentro da boca */}
        <text
          x="70"
          y="97"
          fontFamily="var(--fonte-display), sans-serif"
          fontWeight={900}
          fontSize="72"
          letterSpacing="8"
          className="fill-current"
        >
          IRAX
        </text>
      </g>
    </svg>
  );
}
