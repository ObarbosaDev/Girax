import React from "react";
import { C, EASE, STROKE } from "../theme";
import { MONO } from "../fonts";
import { rnd } from "../lib/anim";

/**
 * O vazamento. Uma particula ambar se solta, pisca, cai com gravidade
 * e muda para faint ao tocar o ralo. Quando a bandeja entra, ela e segurada.
 */
export type Particle = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  birth: number;
  dur: number;
  /** Segurada pela fila de recuperacao: continua ambar. */
  caught?: boolean;
  /** Ja perdida antes do video comecar. */
  lost?: boolean;
  r?: number;
};

export const makeLeak = (
  x: number,
  y: number,
  drainX: number,
  drainY: number,
  count: number,
  from: number,
  every: number,
  dur = 46,
  seed = 1
): Particle[] =>
  Array.from({ length: count }, (_, i) => ({
    x0: x + (rnd(seed * 31 + i) - 0.5) * 18,
    y0: y,
    x1: drainX + (rnd(seed * 71 + i) - 0.5) * 420 + (seed - 4) * 48,
    y1: drainY - rnd(seed * 23 + i) * 14,
    birth: from + i * every,
    dur: dur + Math.floor(rnd(seed * 17 + i) * 14),
  }));

export const MoneyParticles: React.FC<{
  items: Particle[];
  frame: number;
  radius?: number;
  holdAt?: number | null;
  holdY?: number;
}> = ({ items, frame, radius = 5, holdAt = null, holdY = 0 }) => (
  <>
    {items.map((p, i) => {
      const age = frame - p.birth;
      if (age < 0) return null;
      const t = Math.min(1, age / p.dur);
      /** Interceptada pela bandeja: para no meio da queda. */
      const intercepted =
        holdAt !== null && frame >= holdAt && p.caught !== false;
      const tt = intercepted ? Math.min(t, 0.62) : t;
      const x = p.x0 + (p.x1 - p.x0) * tt;
      const gy = tt * tt;
      const y = intercepted
        ? Math.min(p.y0 + (p.y1 - p.y0) * gy, holdY)
        : p.y0 + (p.y1 - p.y0) * gy;
      const landed = t >= 1;
      const flash = age < 2;
      const color =
        intercepted || p.caught
          ? C.accent
          : landed || p.lost
          ? C.faint
          : C.accent;
      const r = p.r ?? radius;
      return (
        <g key={i} opacity={flash && age % 2 === 0 ? 0.35 : 1}>
          <circle cx={x} cy={y} r={r} fill={color} />
          {flash ? (
            <circle
              cx={x}
              cy={y}
              r={r * 2.4}
              fill="none"
              stroke={C.accentStrong}
              strokeWidth={1.5}
            />
          ) : null}
        </g>
      );
    })}
  </>
);

/** O ralo: onde o dinheiro nao medido termina. */
export const Drain: React.FC<{
  cx: number;
  cy: number;
  w: number;
  p?: number;
  label?: string;
}> = ({ cx, cy, w, p = 1, label }) => {
  const half = w / 2;
  return (
    <g opacity={p}>
      <line
        x1={cx - half}
        y1={cy}
        x2={cx + half}
        y2={cy}
        stroke={C.borderStrong}
        strokeWidth={STROKE}
      />
      {Array.from({ length: 11 }, (_, i) => {
        const x = cx - half + (w / 10) * i;
        return (
          <line
            key={i}
            x1={x}
            y1={cy}
            x2={x - 14}
            y2={cy + 28}
            stroke={C.border}
            strokeWidth={STROKE * 0.7}
          />
        );
      })}
      {label ? (
        <text
          x={cx}
          y={cy + 56}
          fill={C.faint}
          textAnchor="middle"
          style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.12em" }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** A bandeja que, pela primeira vez, segura o que escapava. */
export const Tray: React.FC<{
  cx: number;
  cy: number;
  w: number;
  slide: number;
  label: string;
}> = ({ cx, cy, w, slide, label }) => {
  const half = w / 2;
  const dx = (1 - slide) * 900;
  const L = 22;
  return (
    <g transform={`translate(${dx} 0)`} opacity={slide > 0 ? 1 : 0}>
      <line
        x1={cx - half}
        y1={cy}
        x2={cx + half}
        y2={cy}
        stroke={C.accent}
        strokeWidth={4}
      />
      <line
        x1={cx - half}
        y1={cy}
        x2={cx - half}
        y2={cy - L}
        stroke={C.accent}
        strokeWidth={4}
      />
      <line
        x1={cx + half}
        y1={cy}
        x2={cx + half}
        y2={cy - L}
        stroke={C.accent}
        strokeWidth={4}
      />
      <text
        x={cx}
        y={cy + 40}
        fill={C.accent}
        textAnchor="middle"
        style={{
          fontFamily: MONO,
          fontSize: 22,
          letterSpacing: "0.12em",
          fontWeight: 500,
        }}
      >
        {label}
      </text>
    </g>
  );
};

export const easeP = (frame: number, start: number, dur: number) => {
  const t = Math.max(0, Math.min(1, (frame - start) / dur));
  return EASE(t);
};
