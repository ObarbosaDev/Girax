import React from "react";
import { C, STROKE } from "../theme";
import { MONO } from "../fonts";
import { rnd } from "../lib/anim";

export const NODE_W = 196;
export const NODE_H = 104;
export const NODE_GAP = 112;
export const PITCH = NODE_W + NODE_GAP;

export const nodeCenter = (i: number) => NODE_W / 2 + PITCH * i;
export const trackWidth = (n: number) => PITCH * (n - 1) + NODE_W;

/**
 * O trilho da cadeia real: nos em cartao tecnico, setas entre eles
 * e, sobre cada seta, o meio que sustenta aquela passagem.
 */
export const ChainTrack: React.FC<{
  nodes: string[];
  frame: number;
  revealFrom?: number;
  everyFrames?: number;
  mediums?: string[];
  mediumFrom?: number;
  y: number;
  cracks?: { index: number; at: number }[];
  highlight?: number | null;
}> = ({
  nodes,
  frame,
  revealFrom = 0,
  everyFrames = 8,
  mediums = [],
  mediumFrom = 0,
  y,
  cracks = [],
  highlight = null,
}) => {
  const total = trackWidth(nodes.length);
  return (
    <svg
      width={total}
      height={NODE_H + 150}
      viewBox={`0 0 ${total} ${NODE_H + 150}`}
      style={{ overflow: "visible" }}
    >
      <line
        x1={0}
        y1={y + NODE_H / 2}
        x2={total}
        y2={y + NODE_H / 2}
        stroke={C.border}
        strokeWidth={1}
      />
      {nodes.map((label, i) => {
        const appear = Math.max(
          0,
          Math.min(1, (frame - (revealFrom + i * everyFrames)) / 10)
        );
        if (appear <= 0) return null;
        const x = PITCH * i;
        const crack = cracks.find((c) => c.index === i);
        const cracked = crack ? frame >= crack.at : false;
        const on = highlight === i;
        const markColor = cracked || on ? C.accent : C.borderStrong;
        const L = 16;
        return (
          <g key={i} opacity={appear}>
            <rect
              x={x}
              y={y}
              width={NODE_W}
              height={NODE_H}
              fill={C.surface}
              stroke={C.border}
              strokeWidth={1}
            />
            {[
              [x, y, 1, 1],
              [x + NODE_W, y, -1, 1],
              [x, y + NODE_H, 1, -1],
              [x + NODE_W, y + NODE_H, -1, -1],
            ].map(([cx, cy, sx, sy], k) => (
              <g key={k}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + L * sx}
                  y2={cy}
                  stroke={markColor}
                  strokeWidth={2}
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={cy + L * sy}
                  stroke={markColor}
                  strokeWidth={2}
                />
              </g>
            ))}
            <text
              x={x + NODE_W / 2}
              y={y + NODE_H / 2 + 7}
              fill={label === "???" ? C.accent : C.text}
              textAnchor="middle"
              style={{
                fontFamily: MONO,
                fontSize: 19,
                letterSpacing: "0.12em",
                opacity:
                  label === "???"
                    ? 0.4 + 0.6 * Math.abs(Math.sin(frame / 7))
                    : 1,
              }}
            >
              {label}
            </text>
            {cracked ? (
              <path
                d={`M ${x + NODE_W / 2 - 26} ${y + NODE_H} l 10 -16 l 9 12 l 11 -18 l 8 14 l 10 -10`}
                fill="none"
                stroke={C.accent}
                strokeWidth={STROKE}
              />
            ) : null}
            {i < nodes.length - 1 ? (
              <g>
                <line
                  x1={x + NODE_W + 14}
                  y1={y + NODE_H / 2}
                  x2={x + NODE_W + NODE_GAP - 22}
                  y2={y + NODE_H / 2}
                  stroke={C.borderStrong}
                  strokeWidth={STROKE * 0.7}
                />
                <path
                  d={`M ${x + NODE_W + NODE_GAP - 22} ${y + NODE_H / 2} l -12 -7 l 0 14 Z`}
                  fill={C.borderStrong}
                />
                {mediums.length ? (
                  <text
                    x={x + NODE_W + NODE_GAP / 2 - 4}
                    y={y + NODE_H / 2 - 22 + (rnd(i + frame / 6) - 0.5) * 3}
                    fill={C.faint}
                    textAnchor="middle"
                    style={{
                      fontFamily: MONO,
                      fontSize: 15,
                      letterSpacing: "0.12em",
                      opacity:
                        frame > mediumFrom + i * everyFrames ? 0.9 : 0,
                    }}
                  >
                    {mediums[i % mediums.length]}
                  </text>
                ) : null}
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Stepper horizontal de etapas que se acendem em sequencia. */
export const Stepper: React.FC<{
  steps: string[];
  frame: number;
  start: number;
  every: number;
  width: number;
}> = ({ steps, frame, start, every, width }) => {
  const gap = width / (steps.length - 1);
  return (
    <svg width={width} height={92} style={{ overflow: "visible" }}>
      <line
        x1={0}
        y1={26}
        x2={width}
        y2={26}
        stroke={C.border}
        strokeWidth={1}
      />
      {steps.map((s, i) => {
        const on = frame >= start + i * every;
        const x = gap * i;
        return (
          <g key={i}>
            {i > 0 ? (
              <line
                x1={gap * (i - 1)}
                y1={26}
                x2={x}
                y2={26}
                stroke={on ? C.accent : C.border}
                strokeWidth={on ? 3 : 1}
              />
            ) : null}
            <rect
              x={x - 9}
              y={17}
              width={18}
              height={18}
              fill={on ? C.accent : C.bg}
              stroke={on ? C.accent : C.borderStrong}
              strokeWidth={2}
            />
            <text
              x={x}
              y={66}
              fill={on ? C.text : C.faint}
              textAnchor="middle"
              style={{ fontFamily: MONO, fontSize: 17, letterSpacing: "0.12em" }}
            >
              {s}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
