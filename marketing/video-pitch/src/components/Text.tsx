import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, TYPE } from "../theme";
import { DISPLAY, MONO, SERIF } from "../fonts";

const clean = (w: string) =>
  w
    .toLowerCase()
    .replace(/[.,;:?!()"]/g, "")
    .trim();

/**
 * O narrador. Entra palavra por palavra com stagger de 40 ms,
 * sob mascara, e sai inteiro com fade de 8 frames.
 */
export const SerifLine: React.FC<{
  text: string;
  start: number;
  size?: number;
  weight?: 400 | 600;
  accent?: string | string[];
  align?: "left" | "center" | "right";
  maxWidth?: number;
  outAt?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  start,
  size = TYPE.narrator,
  weight = 400,
  accent,
  align = "left",
  maxWidth,
  outAt,
  color = C.text,
  style,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const accents = (
    Array.isArray(accent) ? accent : accent ? [accent] : []
  ).map(clean);
  const out =
    outAt === undefined
      ? 1
      : interpolate(frame, [outAt, outAt + 8], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <div
      style={{
        fontFamily: SERIF,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.22,
        color,
        maxWidth,
        textAlign: align,
        opacity: out,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const d = start + i * 1.2;
        const p = interpolate(frame, [d, d + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE,
        });
        const isAccent = accents.includes(clean(w));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "bottom",
              paddingBottom: size * 0.06,
            }}
          >
            <span
              style={{
                display: "inline-block",
                opacity: p,
                transform: `translateY(${(1 - p) * 12}px)`,
                color: isAccent ? C.accent : "inherit",
                fontWeight: isAccent ? 600 : "inherit",
              }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Mono como maquina de escrever: 2 frames por caractere, cursor em bloco. */
export const MonoTag: React.FC<{
  text: string;
  start?: number;
  size?: number;
  color?: string;
  weight?: 400 | 500;
  cursor?: boolean;
  framesPerChar?: number;
  outAt?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  start = 0,
  size = TYPE.mono,
  color = C.muted,
  weight = 400,
  cursor = false,
  framesPerChar = 2,
  outAt,
  style,
}) => {
  const frame = useCurrentFrame();
  const typed = Math.max(
    0,
    Math.min(text.length, Math.floor((frame - start) / framesPerChar))
  );
  const typing = frame - start < text.length * framesPerChar;
  const blink = Math.floor(frame / 8) % 2 === 0;
  const out =
    outAt === undefined
      ? 1
      : interpolate(frame, [outAt, outAt + 8], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  if (frame < start) return null;
  return (
    <div
      style={{
        fontFamily: MONO,
        fontWeight: weight,
        fontSize: size,
        textTransform: "uppercase",
        letterSpacing: "0.12em",
        fontVariantNumeric: "tabular-nums",
        color,
        opacity: out,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {text.slice(0, typed)}
      {cursor && (typing || blink) ? (
        <span
          style={{
            display: "inline-block",
            width: size * 0.55,
            height: size * 0.95,
            backgroundColor: color,
            verticalAlign: "-0.12em",
            opacity: typing ? 1 : blink ? 1 : 0,
          }}
        />
      ) : null}
    </div>
  );
};

const Drum: React.FC<{
  target: number;
  loops: number;
  p: number;
  size: number;
  color: string;
  weight: 800 | 900;
}> = ({ target, loops, p, size, color, weight }) => {
  const cell = size * 0.9;
  const total = loops * 10 + target;
  const offset = total * p * cell;
  const cells = total + 1;
  return (
    <span
      style={{
        display: "inline-block",
        height: cell,
        overflow: "hidden",
        verticalAlign: "top",
      }}
    >
      <span
        style={{
          display: "block",
          transform: `translateY(${-offset}px)`,
        }}
      >
        {Array.from({ length: cells }, (_, k) => (
          <span
            key={k}
            style={{
              display: "block",
              height: cell,
              lineHeight: `${cell}px`,
              fontFamily: DISPLAY,
              fontWeight: weight,
              fontSize: size,
              color,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {k % 10}
          </span>
        ))}
      </span>
    </span>
  );
};

/**
 * Numeros em odometro: cada digito e um tambor que rola ate o valor final,
 * com os digitos da direita girando mais rapido.
 */
export const OdometerNumber: React.FC<{
  value: string;
  start: number;
  dur?: number;
  size?: number;
  color?: string;
  weight?: 800 | 900;
  style?: React.CSSProperties;
}> = ({
  value,
  start,
  dur = 36,
  size = TYPE.hero,
  color = C.text,
  weight = 900,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const chars = value.split("");
  const digitIdx: number[] = [];
  chars.forEach((c, i) => {
    if (/[0-9]/.test(c)) digitIdx.push(i);
  });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        fontFamily: DISPLAY,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: "0.01em",
        color,
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {chars.map((c, i) => {
        if (!/[0-9]/.test(c)) {
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                height: size * 0.9,
                lineHeight: `${size * 0.9}px`,
                opacity: p > 0.02 ? 1 : 0,
                paddingLeft: c === " " ? size * 0.12 : 0,
                paddingRight: c === " " ? size * 0.12 : 0,
              }}
            >
              {c === " " ? " " : c}
            </span>
          );
        }
        const k = digitIdx.indexOf(i);
        return (
          <Drum
            key={i}
            target={Number(c)}
            loops={1 + k}
            p={p}
            size={size}
            color={color}
            weight={weight}
          />
        );
      })}
    </div>
  );
};

/** Palavra riscada: o traco accent corta da esquerda para a direita em 10 frames. */
export const StrikeWord: React.FC<{
  text: string;
  start: number;
  size?: number;
  font?: "display" | "serif" | "mono";
  color?: string;
  style?: React.CSSProperties;
}> = ({ text, start, size = TYPE.scene, font = "display", color, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const dead = interpolate(frame, [start + 6, start + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const base =
    font === "display"
      ? {
          fontFamily: DISPLAY,
          fontWeight: 800 as const,
          textTransform: "uppercase" as const,
          letterSpacing: "0.04em",
        }
      : font === "mono"
      ? {
          fontFamily: MONO,
          textTransform: "uppercase" as const,
          letterSpacing: "0.12em",
        }
      : { fontFamily: SERIF };
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        fontSize: size,
        lineHeight: 1.05,
        color: color ?? (dead > 0.5 ? C.faint : C.text),
        ...base,
        ...style,
      }}
    >
      {text}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: "52%",
          height: Math.max(3, size * 0.055),
          width: `${p * 100}%`,
          backgroundColor: C.accent,
        }}
      />
    </span>
  );
};
