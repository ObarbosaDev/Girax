import React from "react";
import { C, STROKE } from "../theme";

/**
 * Line art que se constroi: o traco entra por strokeDashoffset,
 * na ordem em que um desenhista faria.
 */
export const DrawPath: React.FC<{
  d: string;
  p?: number;
  stroke?: string;
  width?: number;
  fill?: string;
  opacity?: number;
  cap?: "butt" | "round" | "square";
  dash?: string;
}> = ({
  d,
  p = 1,
  stroke = C.text,
  width = STROKE,
  fill = "none",
  opacity = 1,
  cap = "butt",
  dash,
}) => {
  if (p <= 0) return null;
  const done = p >= 0.999;
  return (
    <path
      d={d}
      pathLength={done && !dash ? undefined : 1}
      fill={fill}
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap={cap}
      strokeLinejoin="miter"
      opacity={opacity}
      strokeDasharray={dash ?? (done ? undefined : 1)}
      strokeDashoffset={dash ? undefined : done ? undefined : 1 - p}
    />
  );
};

export const DrawCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  p?: number;
  stroke?: string;
  width?: number;
  fill?: string;
  opacity?: number;
}> = ({
  cx,
  cy,
  r,
  p = 1,
  stroke = C.text,
  width = STROKE,
  fill = "none",
  opacity = 1,
}) => {
  if (p <= 0) return null;
  const done = p >= 0.999;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      pathLength={done ? undefined : 1}
      fill={fill}
      stroke={stroke}
      strokeWidth={width}
      opacity={opacity}
      strokeDasharray={done ? undefined : 1}
      strokeDashoffset={done ? undefined : 1 - p}
      transform={`rotate(-90 ${cx} ${cy})`}
    />
  );
};
