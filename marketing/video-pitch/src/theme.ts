import { Easing } from "remotion";

/**
 * GIRAX · tokens visuais.
 * Nenhuma cor fora desta tabela pode aparecer no video.
 */
export const C = {
  bg: "#0C0E10",
  surface: "#15181B",
  surface2: "#1C2023",
  border: "#2B3034",
  borderStrong: "#40474D",
  text: "#EDEEEC",
  muted: "#A2A9AE",
  faint: "#767D83",
  accent: "#E2A24A",
  accentStrong: "#F0B968",
  bad: "#B23B2E",
} as const;

export const FPS = 30;
export const W = 1920;
export const H = 1080;

/** Margem de seguranca e grid de 12 colunas. */
export const SAFE = 96;
export const COLS = 12;
export const COL_GAP = 24;
export const COL_W = (W - SAFE * 2 - COL_GAP * (COLS - 1)) / COLS;
export const col = (n: number) => COL_W * n + COL_GAP * (n - 1);
export const colX = (n: number) => SAFE + (COL_W + COL_GAP) * (n - 1);

/** Grade tecnica de fundo. */
export const GRID = 48;
export const GRID_OPACITY = 0.035;

/** Tracos do line art. */
export const STROKE = 2.5;
export const STROKE_STRONG = 4;

/** Easing mecanico. */
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Instrumentos: agulhas e ponteiros. */
export const SPRING = { damping: 14, stiffness: 120, mass: 1 } as const;

/** Escala tipografica. */
export const TYPE = {
  hero: 280,
  heroSmall: 240,
  act: 120,
  scene: 72,
  narrator: 54,
  narratorBig: 64,
  mono: 20,
  monoSmall: 18,
  monoBig: 22,
  footer: 16,
} as const;

export const tnum = { fontVariantNumeric: "tabular-nums" } as const;

/** Duracao padrao de construcao de um desenho (frames). */
export const DRAW = 22;

/** Tempo minimo de leitura do narrador. */
export const readFrames = (text: string) =>
  Math.max(66, Math.ceil(text.split(/\s+/).length * 0.35 * FPS));
