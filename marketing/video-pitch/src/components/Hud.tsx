import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { C, FPS, SAFE, SPRING, TYPE } from "../theme";
import { MONO } from "../fonts";
import { GiraxDial } from "./GiraxDial";
import { HonestyPill } from "./CornerCard";

export const HUD_IN = 900;
export const HUD_OUT = 13470;

/** Marcos de ato no tempo global, com a leitura da agulha em cada um. */
const ACT_TICKS: { at: number; progress: number }[] = [
  { at: 900, progress: 0.14 },
  { at: 3180, progress: 0.28 },
  { at: 4980, progress: 0.45 },
  { at: 8310, progress: 0.6 },
  { at: 9750, progress: 0.75 },
  { at: 11730, progress: 0.9 },
  { at: 13470, progress: 1 },
];

const CHAPTERS: { at: number; label: string }[] = [
  { at: 900, label: "02 · A CADEIA REAL" },
  { at: 2520, label: "03 · O TAMANHO" },
  { at: 3180, label: "04 · AS PERGUNTAS" },
  { at: 4260, label: "05 · NÃO É UM ERP" },
  { at: 4980, label: "06 · DO CARRO AO DINHEIRO" },
  { at: 6720, label: "07 · OS TRÊS MOTORES" },
  { at: 8310, label: "08 · VEHICLE PASSPORT" },
  { at: 9150, label: "09 · CONCESSIONÁRIA" },
  { at: 9750, label: "10 · CONCORRÊNCIA" },
  { at: 10470, label: "11 · ICP" },
  { at: 10830, label: "13 · MODELO" },
  { at: 11190, label: "15 · ZERO CAPITAL" },
  { at: 11730, label: "12 · RISCOS" },
  { at: 12210, label: "18 · MOAT" },
  { at: 12570, label: "17 · AS DEZ FASES" },
  { at: 12870, label: "19 · NORTH STAR" },
  { at: 13110, label: "20 · VEREDITO" },
];

/** O Ato I abre o contador do que ninguem mede. */
const ACT1 = { from: 900, to: 3180 };
/** O Ato III o substitui pela fila que segura o dinheiro. */
const ACT3 = { from: 6130, to: 8310 };

const scramble = (frame: number) => {
  const d = (n: number) => {
    const x = Math.sin((frame + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return String(Math.floor((x - Math.floor(x)) * 10));
  };
  return `${d(1)}${d(2)}.${d(3)}${d(4)}${d(5)}`;
};

const monoStyle = (size: number, color: string): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  fontVariantNumeric: "tabular-nums",
  color,
});

/** HUD persistente: mostrador, capitulo e o contador dos atos I e III. */
export const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < HUD_IN || frame > HUD_OUT) return null;

  const fade = Math.min(
    interpolate(frame, [HUD_IN, HUD_IN + 16], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    interpolate(frame, [HUD_OUT - 16, HUD_OUT], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  let prev = 0;
  let target = 0;
  let tickAt = HUD_IN;
  for (let i = 0; i < ACT_TICKS.length; i++) {
    if (frame >= ACT_TICKS[i].at) {
      prev = i === 0 ? 0 : ACT_TICKS[i - 1].progress;
      target = ACT_TICKS[i].progress;
      tickAt = ACT_TICKS[i].at;
    }
  }
  const s = spring({ frame: frame - tickAt, fps: FPS, config: SPRING });
  const progress = prev + (target - prev) * s;

  const chapter =
    [...CHAPTERS].reverse().find((c) => frame >= c.at) ?? CHAPTERS[0];
  const typed = Math.max(
    0,
    Math.min(chapter.label.length, Math.floor((frame - chapter.at) / 2))
  );

  const inAct1 = frame >= ACT1.from && frame < ACT1.to;
  const inAct3 = frame >= ACT3.from && frame < ACT3.to;

  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: SAFE,
          bottom: SAFE - 10,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <GiraxDial size={56} progress={progress} marks={9} />
        <div style={monoStyle(TYPE.footer, C.faint)}>
          {String(Math.round(progress * 100)).padStart(3, "0")}%
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: SAFE,
          bottom: SAFE,
          ...monoStyle(TYPE.monoSmall, C.faint),
          whiteSpace: "pre",
        }}
      >
        {chapter.label.slice(0, typed)}
      </div>

      {inAct1 ? (
        <div
          style={{
            position: "absolute",
            left: SAFE,
            top: SAFE,
            ...monoStyle(TYPE.mono, C.faint),
          }}
        >
          {`R$ ${scramble(frame)} · NÃO MEDIDO`}
        </div>
      ) : null}

      {inAct3 ? (
        <div
          style={{
            position: "absolute",
            left: SAFE,
            top: SAFE,
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={monoStyle(TYPE.mono, C.accent)}>
            FILA DE RECUPERAÇÃO · R$ 2.780
          </div>
          <HonestyPill kind="SIMULACAO" size={14} start={ACT3.from} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
