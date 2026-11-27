import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, STROKE } from "../theme";
import { MONO, SERIF } from "../fonts";
import { gearPath } from "../lib/geom";
import { DrawCircle, DrawPath } from "./DrawPath";

/** Engrenagem parametrica. Nada fica parado. */
export const Gear: React.FC<{
  cx: number;
  cy: number;
  r: number;
  teeth?: number;
  rotation?: number;
  color?: string;
  width?: number;
  draw?: number;
  hub?: boolean;
}> = ({
  cx,
  cy,
  r,
  teeth = 14,
  rotation = 0,
  color = C.text,
  width = STROKE,
  draw = 1,
  hub = true,
}) => (
  <g transform={`rotate(${rotation} ${cx} ${cy})`}>
    <DrawPath
      d={gearPath(cx, cy, r, r * 0.84, teeth)}
      p={draw}
      stroke={color}
      width={width}
    />
    {hub ? (
      <>
        <DrawCircle
          cx={cx}
          cy={cy}
          r={r * 0.22}
          p={draw}
          stroke={color}
          width={width}
        />
        {[0, 60, 120].map((a) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1={cx - Math.cos(rad) * r * 0.78}
              y1={cy - Math.sin(rad) * r * 0.78}
              x2={cx + Math.cos(rad) * r * 0.78}
              y2={cy + Math.sin(rad) * r * 0.78}
              stroke={color}
              strokeWidth={width * 0.55}
              opacity={draw >= 0.98 ? 0.8 : 0}
            />
          );
        })}
      </>
    ) : null}
  </g>
);

/** Celular em line art, com cantos praticamente vivos. */
export const PhoneFrame: React.FC<{
  w: number;
  h: number;
  draw?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ w, h, draw = 1, children, style }) => {
  const sw = STROKE;
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <DrawPath
          d={`M 8 ${h - 8} L 8 8 L ${w - 8} 8 L ${w - 8} ${h - 8} Z`}
          p={Math.min(1, draw / 0.6)}
          width={sw}
        />
        <DrawPath
          d={`M ${w / 2 - 26} 26 L ${w / 2 + 26} 26`}
          p={Math.max(0, (draw - 0.5) / 0.5)}
          width={sw * 0.8}
        />
        <DrawPath
          d={`M 26 44 L ${w - 26} 44`}
          p={Math.max(0, (draw - 0.5) / 0.5)}
          width={1}
          stroke={C.border}
        />
        <DrawPath
          d={`M ${w / 2 - 40} ${h - 24} L ${w / 2 + 40} ${h - 24}`}
          p={Math.max(0, (draw - 0.6) / 0.4)}
          width={sw * 0.8}
          stroke={C.borderStrong}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 26,
          right: 26,
          top: 58,
          bottom: 44,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Barras horizontais decrescentes. A cadeia da honestidade. */
export const FunnelBars: React.FC<{
  items: { label: string; value: string; w: number }[];
  start: number;
  every?: number;
  width: number;
  barH?: number;
  gap?: number;
  dimAt?: number | null;
  keepIndex?: number;
}> = ({
  items,
  start,
  every = 22,
  width,
  barH = 62,
  gap = 26,
  dimAt = null,
  keepIndex = -1,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width }}>
      {items.map((it, i) => {
        const at = start + i * every;
        const p = interpolate(frame, [at, at + 20], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE,
        });
        const dimmed =
          dimAt !== null && frame >= dimAt + i * 4 && i !== keepIndex;
        const keep = i === keepIndex;
        const pulse =
          dimAt !== null && keep
            ? 1 +
              0.04 *
                Math.max(
                  0,
                  Math.sin(((frame - dimAt - 20) / 14) * Math.PI)
                )
            : 1;
        return (
          <div
            key={i}
            style={{
              marginBottom: gap,
              opacity: p,
              transform: `scaleY(${pulse})`,
              transformOrigin: "left center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
              }}
            >
              <div
                style={{
                  width: it.w * width * p,
                  height: barH,
                  backgroundColor: dimmed ? "transparent" : C.accent,
                  border: `2px solid ${dimmed ? C.faint : C.accent}`,
                  boxSizing: "border-box",
                }}
              />
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 22,
                  letterSpacing: "0.12em",
                  color: dimmed ? C.faint : C.text,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                }}
              >
                {it.value}
              </div>
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: MONO,
                fontSize: 17,
                letterSpacing: "0.12em",
                color: dimmed ? C.faint : C.muted,
              }}
            >
              {it.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Anel de cronometro que fecha antes de completar a volta. */
export const TimerRing: React.FC<{
  cx: number;
  cy: number;
  r: number;
  p: number;
  color?: string;
}> = ({ cx, cy, r, p, color = C.accent }) => (
  <>
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={C.border}
      strokeWidth={2}
    />
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={color}
      strokeWidth={4}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
      transform={`rotate(-90 ${cx} ${cy})`}
    />
  </>
);

/** Fachada simples de oficina, em line art. */
export const Shop: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  draw?: number;
  accent?: boolean;
}> = ({ x, y, w, h, label, draw = 1, accent = false }) => {
  const stroke = accent ? C.accent : C.text;
  return (
    <g>
      <DrawPath
        d={`M ${x} ${y + h} L ${x} ${y + 40} L ${x + w / 2} ${y} L ${x + w} ${y + 40} L ${x + w} ${y + h} Z`}
        p={Math.min(1, draw / 0.6)}
        stroke={stroke}
      />
      <DrawPath
        d={`M ${x + w * 0.22} ${y + h} L ${x + w * 0.22} ${y + h * 0.58} L ${x + w * 0.78} ${y + h * 0.58} L ${x + w * 0.78} ${y + h}`}
        p={Math.max(0, (draw - 0.5) / 0.5)}
        stroke={stroke}
        width={STROKE * 0.8}
      />
      <text
        x={x + w / 2}
        y={y + h + 34}
        fill={accent ? C.accent : C.muted}
        textAnchor="middle"
        style={{ fontFamily: MONO, fontSize: 19, letterSpacing: "0.12em" }}
      >
        {label}
      </text>
    </g>
  );
};

/** Sino em line art, toca uma vez. */
export const Bell: React.FC<{
  cx: number;
  cy: number;
  s: number;
  ring: number;
}> = ({ cx, cy, s, ring }) => {
  const tilt = Math.sin(ring * Math.PI * 5) * 10 * Math.max(0, 1 - ring);
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy - s})`}>
      <DrawPath
        d={`M ${cx - s} ${cy} C ${cx - s} ${cy - s * 1.1} ${cx - s * 0.5} ${cy - s * 1.5} ${cx} ${cy - s * 1.5} C ${cx + s * 0.5} ${cy - s * 1.5} ${cx + s} ${cy - s * 1.1} ${cx + s} ${cy} Z`}
        stroke={ring > 0 ? C.accent : C.text}
      />
      <circle
        cx={cx}
        cy={cy + s * 0.22}
        r={s * 0.16}
        fill={ring > 0 ? C.accent : C.text}
      />
    </g>
  );
};

/** Rotulo serifado curto, usado ao lado dos vazamentos. */
export const SerifNote: React.FC<{
  text: string;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, size = 30, color = C.muted, style }) => (
  <div
    style={{
      fontFamily: SERIF,
      fontSize: size,
      color,
      lineHeight: 1.2,
      ...style,
    }}
  >
    {text}
  </div>
);
