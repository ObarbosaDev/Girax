import { cn } from "@/lib/utils";

/**
 * G de lâminas: o G é a moldura (topo varrido, haste, base e esporão) e IRAX mora dentro da boca do G, em letras
 * pesadas inclinadas, separadas como lâminas. Lê-se GIRAX de uma vez. Desenhado em pé e inclinado depois (16 graus).
 * Desenho próprio: usa a ideia de lâminas e frestas, não a forma de nenhuma marca existente.
 */
const INCLINACAO = 16;

// Letras IRAX em linhas de centro, altura 100 e largura 60, como as letras da palavra da marca.
const I = "M30 8 L30 92";
const R = "M12 92 L12 8 L46 8 L54 16 L54 38 L46 46 L12 46 M32 46 L54 92";
const A = "M8 92 L24 8 L40 8 L56 92 M18 68 L46 68";
const X1 = "M10 8 L54 92";
const X2 = "M54 8 L10 92";

export type TomDasLaminas = "mono" | "ouro";

export function LogoLaminas({ className, titulo, tom = "mono" }: { className?: string; titulo?: string; tom?: TomDasLaminas }) {
  const destaque = tom === "ouro" ? "fill-acento" : "fill-current";
  const letra = { fill: "none", stroke: "currentColor", strokeWidth: 19, strokeLinejoin: "miter", strokeLinecap: "butt" } as const;
  return (
    <svg
      viewBox="0 0 470 140"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <g transform={`translate(44 0) skewX(${-INCLINACAO})`}>
        {/* o G */}
        <path d="M64 0 H410 V24 H0 Q0 0 64 0 Z" className="fill-current" />
        <path d="M0 32 H34 V98 H0 Z" className="fill-current" />
        <path d="M0 104 H364 V132 H64 Q0 132 0 104 Z" className="fill-current" />
        <path d="M368 72 H410 V132 H368 Z" className={destaque} />
        <path d="M318 72 H410 V96 H318 Z" className={destaque} />
        {/* IRAX dentro da boca do G */}
        <g transform="translate(70 36) scale(0.64)">
          <path d={I} {...letra} />
        </g>
        <g transform="translate(118 36) scale(0.64)">
          <path d={R} {...letra} />
        </g>
        <g transform="translate(184 36) scale(0.64)">
          <path d={A} {...letra} />
        </g>
        <g transform="translate(252 36) scale(0.64)">
          <path d={X1} {...letra} />
          <path d={X2} {...letra} />
        </g>
      </g>
    </svg>
  );
}
