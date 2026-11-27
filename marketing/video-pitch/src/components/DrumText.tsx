import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE } from "../theme";
import { DISPLAY } from "../fonts";
import { rnd } from "../lib/anim";

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Texto em display construido letra por letra, com rolagem vertical
 * de tambor que trava com um clique.
 */
export const DrumText: React.FC<{
  text: string;
  start: number;
  size: number;
  every?: number;
  dur?: number;
  color?: string;
  weight?: 800 | 900;
  style?: React.CSSProperties;
}> = ({
  text,
  start,
  size,
  every = 1.6,
  dur = 13,
  color = C.text,
  weight = 900,
  style,
}) => {
  const frame = useCurrentFrame();
  const cell = size * 0.92;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        fontFamily: DISPLAY,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        color,
        lineHeight: 0.92,
        ...style,
      }}
    >
      {text.split("").map((ch, i) => {
        if (ch === " ") {
          return (
            <span key={i} style={{ display: "inline-block", width: size * 0.3 }} />
          );
        }
        const at = start + i * every;
        const p = interpolate(frame, [at, at + dur], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE,
        });
        const stack = [
          ALPHA[Math.floor(rnd(i * 3.1) * 26)],
          ALPHA[Math.floor(rnd(i * 7.7) * 26)],
          ALPHA[Math.floor(rnd(i * 11.3) * 26)],
          ch,
        ];
        return (
          <span
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              height: cell,
              overflow: "hidden",
              verticalAlign: "top",
              opacity: p > 0 ? 1 : 0,
            }}
          >
            {/* medida: a largura da celula e a da letra final */}
            <span style={{ visibility: "hidden" }}>{ch}</span>
            <span
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                transform: `translateY(${-(stack.length - 1) * cell * p}px)`,
              }}
            >
              {stack.map((sc, k) => (
                <span
                  key={k}
                  style={{
                    display: "block",
                    height: cell,
                    lineHeight: `${cell}px`,
                    textAlign: "center",
                  }}
                >
                  {sc}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};
