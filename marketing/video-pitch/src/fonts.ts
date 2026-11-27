import { loadFont as loadDisplay } from "@remotion/google-fonts/BigShoulders";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";

const SUBSETS = ["latin", "latin-ext"] as const;

/** Display: titulos de ato, numeros heroicos, wordmark. */
export const DISPLAY = loadDisplay("normal", {
  weights: ["800", "900"],
  subsets: [...SUBSETS],
}).fontFamily;

/** Narrador: as frases que contam a historia. */
export const SERIF = loadSerif("normal", {
  weights: ["400", "600"],
  subsets: [...SUBSETS],
}).fontFamily;

/** Instrumento: tags, rotulos, fontes, dados. */
export const MONO = loadMono("normal", {
  weights: ["400", "500"],
  subsets: [...SUBSETS],
}).fontFamily;

export const display = (size: number, weight: 800 | 900 = 900) => ({
  fontFamily: DISPLAY,
  fontWeight: weight,
  fontSize: size,
  textTransform: "uppercase" as const,
  letterSpacing: "0.04em",
  lineHeight: 0.9,
  fontVariantNumeric: "tabular-nums" as const,
});

export const serif = (size: number, weight: 400 | 600 = 400) => ({
  fontFamily: SERIF,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.22,
});

export const mono = (size: number, weight: 400 | 500 = 400) => ({
  fontFamily: MONO,
  fontWeight: weight,
  fontSize: size,
  textTransform: "uppercase" as const,
  letterSpacing: "0.12em",
  fontVariantNumeric: "tabular-nums" as const,
});
