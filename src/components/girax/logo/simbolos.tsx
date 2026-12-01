import { cn } from "@/lib/utils";
import { GrupoDeLetras } from "./palavra";

/** Todos os símbolos cabem em 100 x 100, usam `currentColor` para o corpo e o dourado do tema para o ponteiro. */
type Props = { className?: string };

const base = { viewBox: "0 0 100 100", fill: "none", "aria-hidden": true } as const;

/** 1. G de painel: G de cantos chanfrados, com o ponteiro dourado cruzando a abertura. */
export function SimboloGPainel({ className }: Props) {
  return (
    <svg {...base} className={cn("size-full", className)} strokeWidth="16" strokeLinejoin="miter" strokeLinecap="butt">
      <path d="M86 30 L86 24 L72 10 L28 10 L14 24 L14 76 L28 90 L72 90 L86 76 L86 54 L52 54" stroke="currentColor" />
      <path d="M48 56 L84 20" className="stroke-acento" strokeWidth="11" />
    </svg>
  );
}

/** 2. Giro: o G é a escala de um mostrador, 270 graus de marcas, e o ponteiro dourado sai do centro. */
export function SimboloGiro({ className }: Props) {
  const marcas = Array.from({ length: 28 }, (_, i) => 28 + i * (304 / 27));
  const ponto = (graus: number, r: number) => {
    const a = ((graus - 90) * Math.PI) / 180;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] as const;
  };
  return (
    <svg {...base} className={cn("size-full", className)}>
      {marcas.map((g, i) => {
        const [x1, y1] = ponto(g, 46);
        const [x2, y2] = ponto(g, i % 3 === 0 ? 30 : 36);
        return <line key={g} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 3 === 0 ? 6 : 4.5} strokeLinecap="butt" />;
      })}
      <path d="M50 50 L84 50" stroke="currentColor" strokeWidth="6" />
      <path d="M50 50 L80 22" className="stroke-acento" strokeWidth="8" strokeLinecap="butt" />
      <rect x="44" y="44" width="12" height="12" className="fill-acento" />
    </svg>
  );
}

/** 3. Disco: o G é um disco de freio: anel, furos de ventilação, cubo e a barra do G em dourado. */
export function SimboloDisco({ className }: Props) {
  const furos = Array.from({ length: 8 }, (_, i) => (i * 360) / 8 + 22.5);
  return (
    <svg {...base} className={cn("size-full", className)}>
      <path d="M86 30 A40 40 0 1 0 90 50 L58 50" stroke="currentColor" strokeWidth="12" strokeLinecap="butt" strokeLinejoin="miter" />
      <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="6" />
      {furos.map((g) => {
        const a = (g * Math.PI) / 180;
        return <circle key={g} cx={50 + 27 * Math.cos(a)} cy={50 + 27 * Math.sin(a)} r="3.2" fill="currentColor" />;
      })}
      <path d="M62 50 L92 50" className="stroke-acento" strokeWidth="12" />
    </svg>
  );
}

/** 4. Placa: GIRAX estampado em uma placa de canto cortado, com o selo do ponteiro à esquerda. */
export function SimboloPlaca({ className }: Props) {
  return (
    <svg viewBox="0 0 360 120" fill="none" aria-hidden="true" className={cn("h-auto w-full", className)}>
      <path d="M0 0 H336 L360 24 V120 H0 Z" fill="currentColor" />
      <path d="M8 8 H332 L352 28 V112 H8 Z" className="fill-fundo" />
      <rect x="8" y="8" width="44" height="104" className="fill-acento" />
      <path d="M18 88 A14 14 0 0 1 42 88" stroke="#0b0c0f" strokeWidth="5" fill="none" />
      <path d="M30 88 L40 72" stroke="#0b0c0f" strokeWidth="5" />
      <g transform="translate(66 17) scale(0.86)" className="text-tinta">
        <GrupoDeLetras />
      </g>
    </svg>
  );
}

/** 5. X ponteiro: a tecla do painel com o X, e uma das diagonais é o ponteiro dourado. */
export function SimboloXPonteiro({ className }: Props) {
  return (
    <svg {...base} className={cn("size-full", className)}>
      <path d="M0 0 H76 L100 24 V100 H0 Z" fill="currentColor" />
      <path d="M26 26 L74 74" className="stroke-fundo" strokeWidth="14" strokeLinecap="butt" />
      <path d="M74 26 L26 74" className="stroke-acento" strokeWidth="14" strokeLinecap="butt" />
    </svg>
  );
}
