import React from "react";
import { C } from "../theme";
import { arcPath, polar } from "../lib/geom";
import { DrawPath } from "./DrawPath";
import { DISPLAY } from "../fonts";

const START = 180;
const SWEEP = 270;
/** Ponto de leitura: cerca de 2 horas no relogio. */
export const READING = (330 - START) / SWEEP;

export type DialTick = { at: number; label?: string; on?: boolean };

/**
 * O logo da GIRAX: mostrador parcial de 270 graus, aberto no quadrante
 * inferior esquerdo, que se le como a letra G.
 */
export const GiraxDial: React.FC<{
  size: number;
  progress?: number;
  build?: number;
  marks?: number;
  showNeedle?: boolean;
  readingAt?: number;
  ticks?: DialTick[];
  needleColor?: string;
  arcColor?: string;
  opacity?: number;
  tremor?: number;
}> = ({
  size,
  progress = READING,
  build = 1,
  marks = 9,
  showNeedle = true,
  readingAt = READING,
  ticks,
  needleColor = C.text,
  arcColor = C.text,
  opacity = 1,
  tremor = 0,
}) => {
  const V = 100;
  const cx = 50;
  const cy = 50;
  const r = 38;
  const sw = (2.5 * V) / size;

  const arcP = Math.min(1, build / 0.6);
  const markP = Math.max(0, (build - 0.45) / 0.45);

  const shortMarks = ticks
    ? ticks.map((t) => ({ at: t.at, on: t.on ?? false, label: t.label }))
    : Array.from({ length: marks }, (_, i) => ({
        at: (i + 0.5) / marks,
        on: false,
        label: undefined as string | undefined,
      }));

  const needleDeg = START + SWEEP * progress;
  const [nx, ny] = polar(cx, cy, 27, needleDeg);
  const [hx, hy] = polar(cx, cy, 5, needleDeg);

  return (
    <svg
      viewBox={`0 0 ${V} ${V}`}
      width={size}
      height={size}
      style={{ opacity, overflow: "visible" }}
    >
      <g transform={`translate(${tremor} 0)`}>
        <DrawPath
          d={arcPath(cx, cy, r, START, SWEEP)}
          p={arcP}
          stroke={arcColor}
          width={sw}
        />
        {shortMarks.map((m, i) => {
          const appear = Math.max(
            0,
            Math.min(1, (markP - (i / Math.max(1, shortMarks.length)) * 0.9) * 8)
          );
          if (appear <= 0) return null;
          const deg = START + SWEEP * m.at;
          const [x1, y1] = polar(cx, cy, 30, deg);
          const [x2, y2] = polar(cx, cy, r - sw / 2, deg);
          return (
            <line
              key={`m${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={m.on ? C.accent : arcColor}
              strokeWidth={m.on ? sw * 1.2 : sw * 0.8}
              opacity={appear * (m.on ? 1 : 0.85)}
            />
          );
        })}
        {(() => {
          const deg = START + SWEEP * readingAt;
          const [x1, y1] = polar(cx, cy, 23, deg);
          const [x2, y2] = polar(cx, cy, r - sw / 2, deg);
          return (
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={C.accent}
              strokeWidth={sw * 1.4}
              opacity={markP}
            />
          );
        })()}
        {showNeedle && build > 0.85 ? (
          <>
            <line
              x1={hx}
              y1={hy}
              x2={nx}
              y2={ny}
              stroke={needleColor}
              strokeWidth={sw * 0.9}
            />
            <circle cx={cx} cy={cy} r={sw * 1.5} fill={needleColor} />
          </>
        ) : null}
      </g>
    </svg>
  );
};

/** Wordmark GIRAX em display 900, tracking 0.04em. */
export const Wordmark: React.FC<{
  size: number;
  color?: string;
  opacity?: number;
}> = ({ size, color = C.text, opacity = 1 }) => (
  <div
    style={{
      fontFamily: DISPLAY,
      fontWeight: 900,
      fontSize: size,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      color,
      opacity,
      lineHeight: 0.9,
    }}
  >
    GIRAX
  </div>
);
