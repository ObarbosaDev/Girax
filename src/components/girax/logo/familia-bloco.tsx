import { cn } from "@/lib/utils";
import { GrupoDeLetras } from "./palavra";

/**
 * Família "bloco": o símbolo é um bloco sólido com o canto inferior direito cortado (a tecla do painel), um G de
 * traço grosso de pontas redondas e UM ponto dourado no canto superior, como o selo de um mostrador. Cor chapada,
 * sem degradê. O nome vai em minúsculas, desenhado com o mesmo traço do G.
 */
export type TomDoBloco = "grafite" | "ouro" | "prata";

const TONS: Record<TomDoBloco, { bloco: string; g: string; ponto: string }> = {
  grafite: { bloco: "#14171c", g: "#ffffff", ponto: "#d4af37" },
  ouro: { bloco: "#d4af37", g: "#0b0c0f", ponto: "#ffffff" },
  prata: { bloco: "#d9dde1", g: "#0b0c0f", ponto: "#b8932f" },
};

export function SimboloBloco({ tom = "grafite", className }: { tom?: TomDoBloco; className?: string }) {
  const t = TONS[tom];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={cn("size-full", className)}>
      <path d="M0 0 H120 V94 L94 120 H0 Z" fill={t.bloco} />
      <path d="M79.4 43 A28 28 0 1 0 86 61 L62 61" fill="none" stroke={t.g} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="96" cy="26" r="8" fill={t.ponto} />
    </svg>
  );
}

/**
 * "girax" em minúsculas, de linhas de centro com traço de 11 e pontas redondas, o mesmo traço do G do símbolo.
 * O pingo do i é o ponto dourado. Largura 236, altura 108.
 */
export function PalavraMinuscula({ className, titulo, corDoPingo = "#d4af37" }: { className?: string; titulo?: string; corDoPingo?: string }) {
  return (
    <svg
      viewBox="0 -4 236 108"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* g */}
      <circle cx="24" cy="50" r="19" />
      <path d="M43 31 V76 Q43 94 24 94 Q12 94 6 86" />
      {/* i */}
      <path d="M68 31 V69" />
      <circle cx="68" cy="9" r="7.5" fill={corDoPingo} stroke="none" />
      {/* r */}
      <path d="M92 31 V69 M92 50 Q92 31 112 31" />
      {/* a */}
      <circle cx="152" cy="50" r="19" />
      <path d="M171 31 V69" />
      {/* x */}
      <path d="M192 31 L228 69 M228 31 L192 69" />
    </svg>
  );
}

/**
 * "girax" em minúsculas de cantos chanfrados: as curvas viram octógonos e as pontas são cortadas retas, a mesma
 * linguagem da tecla e do canto cortado do painel. Uma diagonal do x é o ponteiro dourado e o pingo do i é um quadrado.
 */
export function PalavraMinusculaChanfrada({ className, titulo }: { className?: string; titulo?: string }) {
  return (
    <svg
      viewBox="0 -4 236 108"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="12"
      strokeLinejoin="miter"
      strokeLinecap="butt"
    >
      {/* g */}
      <path d="M15 31 H33 L43 41 V59 L33 69 H15 L5 59 V41 Z" />
      <path d="M43 31 V82 L33 92 H13 L6 85" />
      {/* i */}
      <path d="M68 31 V69" />
      <rect x="61" y="0" width="14" height="14" className="fill-acento" stroke="none" />
      {/* r */}
      <path d="M92 69 V31 M92 49 L110 31 H118" />
      {/* a */}
      <path d="M143 31 H161 L171 41 V59 L161 69 H143 L133 59 V41 Z" />
      <path d="M171 31 V69" />
      {/* x */}
      <path d="M192 31 L228 69" />
      <path d="M228 31 L192 69" className="stroke-acento" />
    </svg>
  );
}

/**
 * G em movimento: o G chanfrado inclinado, como se corresse, cortado por frestas finas (as frestas de uma peça
 * aerodinâmica) e com o ponteiro dourado cruzando a abertura. Desenho próprio, sem inspiração direta em marca existente.
 */
export function SimboloMovimento({ className, id = "mov" }: { className?: string; id?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("size-full", className)} fill="none">
      <defs>
        <mask id={`${id}-fendas`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
          <rect x="-20" y="-20" width="140" height="140" fill="#fff" />
          <path d="M50 0 L40 100 M64 0 L54 100" stroke="#000" strokeWidth="3.4" />
        </mask>
      </defs>
      <g transform="translate(14 0) skewX(-14)">
        <g mask={`url(#${id}-fendas)`}>
          <path
            d="M84 30 L84 24 L70 10 L30 10 L12 28 L12 72 L30 90 L70 90 L88 72 L88 54 L52 54"
            stroke="currentColor"
            strokeWidth="19"
            strokeLinejoin="miter"
            strokeLinecap="butt"
          />
        </g>
        <path d="M46 56 L86 18" className="stroke-acento" strokeWidth="9" strokeLinecap="butt" />
      </g>
    </svg>
  );
}

/**
 * G em movimento, versão 2. O topo não fecha: a barra de cima segue em fuga e termina num corte inclinado, como uma
 * peça aerodinâmica. As duas frestas cortam só as barras de cima e de baixo. O ponteiro dourado deixou de cruzar o G:
 * ele é a barra do G, uma cunha que aponta para o centro do mostrador. `simples` tira as frestas, para ícone pequeno.
 */
export function SimboloMovimentoV2({ className, id = "mov2", simples = false }: { className?: string; id?: string; simples?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("size-full", className)} fill="none">
      {simples ? null : (
        <defs>
          <mask id={`${id}-fendas`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="140">
            <rect x="-20" y="-20" width="160" height="140" fill="#fff" />
            <path d="M44 0 V100 M58 0 V100" stroke="#000" strokeWidth="3.6" />
          </mask>
        </defs>
      )}
      <g transform="translate(12 0) skewX(-14)">
        <g mask={simples ? undefined : `url(#${id}-fendas)`}>
          <path d="M104 14 L30 14 L12 32 L12 68 L30 86 L70 86 L88 68 L88 62" stroke="currentColor" strokeWidth={simples ? 22 : 19} strokeLinejoin="miter" strokeLinecap="butt" />
        </g>
        <path d="M30 52 L88 41 L88 63 Z" className="fill-acento" />
      </g>
    </svg>
  );
}

/** Inclinação única da família de velocidade, em graus. Símbolo e nome usam a mesma. */
export const INCLINACAO = -16;

/** O G de velocidade, desenhado em pé e inclinado depois: quinas afiadas, topo em ponta e frestas finas. */
const CONTORNO_G =
  "M104 6 L24 6 L4 26 L4 74 L24 94 L96 94 L96 48 L56 48 L56 62 L76 62 L76 74 L46 74 L34 62 L34 38 L46 26 L90 26 Z";

export type VarianteDeVelocidade = "lamina" | "faixa" | "bloco";

/**
 * Símbolo de velocidade, sem ponteiro. Três variações do mesmo G:
 * - lamina: só o G, com duas frestas.
 * - faixa: o G com a segunda fresta preenchida em dourado, como uma faixa de corrida.
 * - bloco: o G num bloco inclinado.
 */
export function SimboloVelocidade({ variante = "lamina", className, id = "vel" }: { variante?: VarianteDeVelocidade; className?: string; id?: string }) {
  const g = (cor: string, faixa: boolean) => (
    <g transform={`translate(${variante === "bloco" ? 22 : 12} ${variante === "bloco" ? 18 : 4}) skewX(${INCLINACAO}) scale(${variante === "bloco" ? 0.68 : 0.9})`}>
      <g mask={`url(#${id}-fendas)`}>
        <path d={CONTORNO_G} fill={cor} />
      </g>
      {faixa ? <path d="M66 6 L58 94" stroke="#d4af37" strokeWidth="3.4" /> : null}
    </g>
  );
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className={cn("size-full", className)}>
      <defs>
        <mask id={`${id}-fendas`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160">
          <rect x="-20" y="-20" width="160" height="160" fill="#fff" />
          <path d="M58 -10 L50 110 M66 -10 L58 110" stroke="#000" strokeWidth="3.4" />
        </mask>
      </defs>
      {variante === "bloco" ? <path d="M18 0 H120 L102 100 H0 Z" fill="#14171c" /> : null}
      {g(variante === "bloco" ? "#ffffff" : "currentColor", variante === "faixa" || variante === "bloco")}
    </svg>
  );
}

/** GIRAX em maiúsculas inclinadas no mesmo ângulo do símbolo, com o traço das letras já usadas na marca. */
export function PalavraVelocidade({ className, titulo }: { className?: string; titulo?: string }) {
  return (
    <svg
      viewBox="-6 0 336 100"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("h-auto", className)}
    >
      <g transform={`translate(${Math.tan((-INCLINACAO * Math.PI) / 180) * 50 - 8} 0) skewX(${INCLINACAO})`}>
        <GrupoDeLetras />
      </g>
    </svg>
  );
}
