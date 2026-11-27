import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, H, W } from "../theme";
import { polar, sectorPath } from "../lib/geom";

const R = 1160;

/**
 * A transicao entre atos: uma mascara radial varre a tela 360 graus
 * em sentido horario a partir do centro, como um ponteiro,
 * com uma linha fina accent na borda que avanca.
 */
export const GiroWipe: React.FC<{
  start: number;
  dur?: number;
  mode?: "out" | "in";
}> = ({ start, dur = 18, mode = "out" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  if (mode === "out" && p <= 0) return null;
  if (mode === "in" && p >= 1) return null;

  const cx = W / 2;
  const cy = H / 2;
  const sweep = 360 * p;
  const d =
    mode === "out"
      ? sectorPath(cx, cy, R, -90, Math.max(0.001, sweep))
      : sectorPath(cx, cy, R, -90 + sweep, Math.max(0.001, 360 - sweep));
  const edgeDeg = -90 + sweep;
  const [ex, ey] = polar(cx, cy, R, edgeDeg);
  const showEdge = p > 0.001 && p < 0.999;

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <path d={d} fill={C.bg} />
        {showEdge ? (
          <line
            x1={cx}
            y1={cy}
            x2={ex}
            y2={ey}
            stroke={C.accent}
            strokeWidth={2}
          />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
