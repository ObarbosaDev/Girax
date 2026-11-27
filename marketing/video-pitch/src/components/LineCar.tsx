import React from "react";
import { C, STROKE } from "../theme";
import { DrawCircle, DrawPath } from "./DrawPath";
import { MONO } from "../fonts";

export const CAR_VB = { w: 420, h: 150 };

const BODY =
  "M 18 112 L 18 94 C 18 87 24 82 32 80 L 98 68 L 142 38 C 152 31 165 27 180 27 L 262 27 C 277 27 291 32 300 41 L 330 71 L 392 82 C 402 84 406 90 406 98 L 406 112";
const UNDER =
  "M 406 112 L 352 112 A 42 42 0 0 0 268 112 L 152 112 A 42 42 0 0 0 68 112 L 18 112";
const BELT = "M 124 70 L 326 70";
const GLASS_REAR = "M 176 33 L 150 44 L 132 67 L 176 67 Z";
const GLASS_FRONT = "M 266 33 L 296 42 L 316 67 L 266 67 Z";
const DOOR_A = "M 182 34 L 182 67";
const DOOR_B = "M 222 34 L 222 67";
const DOOR_C = "M 258 34 L 258 67";
const DOOR_SPLIT_1 = "M 221 70 L 221 108";
const DOOR_SPLIT_2 = "M 151 72 L 151 108";
const HANDLE_1 = "M 192 80 L 208 80";
const HANDLE_2 = "M 234 80 L 250 80";
const MIRROR = "M 264 68 L 278 62 L 284 67";
const LAMP_FRONT = "M 390 88 L 404 94";
const LAMP_REAR = "M 20 96 L 34 96";
const SILL = "M 60 108 L 360 108";

export type CarPoint = "freio" | "suspensao" | "oleo" | "pneus" | "eletrica";

const POINTS: Record<
  CarPoint,
  { x: number; y: number; label: string; lx: number; ly: number }
> = {
  freio: { x: 310, y: 112, label: "PASTILHAS", lx: 318, ly: 178 },
  suspensao: { x: 110, y: 76, label: "AMORTECEDORES", ly: -8, lx: 96 },
  oleo: { x: 366, y: 94, label: "ÓLEO", lx: 380, ly: 178 },
  pneus: { x: 110, y: 112, label: "ALINHAMENTO", lx: 102, ly: 178 },
  eletrica: { x: 236, y: 50, label: "ELÉTRICA", lx: 236, ly: -8 },
};

const Wheel: React.FC<{ cx: number; spin: number; p: number; stroke: string }> = ({
  cx,
  spin,
  p,
  stroke,
}) => (
  <g>
    <DrawCircle cx={cx} cy={112} r={34} p={p} stroke={stroke} />
    <g transform={`rotate(${spin} ${cx} 112)`}>
      <DrawCircle cx={cx} cy={112} r={13} p={p} stroke={stroke} />
      {[0, 45, 90, 135].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <line
            key={a}
            x1={cx - Math.cos(rad) * 31}
            y1={112 - Math.sin(rad) * 31}
            x2={cx + Math.cos(rad) * 31}
            y2={112 + Math.sin(rad) * 31}
            stroke={stroke}
            strokeWidth={STROKE * 0.6}
            opacity={p >= 0.98 ? 0.75 : 0}
          />
        );
      })}
    </g>
  </g>
);

/**
 * O seda em line art que atravessa o video inteiro.
 * Perfil voltado para a direita, rodas que giram, pontos de inspecao.
 */
export const LineCar: React.FC<{
  width: number;
  draw?: number;
  spin?: number;
  active?: CarPoint[];
  pointLabels?: boolean;
  scan?: number | null;
  dim?: boolean;
  opacity?: number;
}> = ({
  width,
  draw = 1,
  spin = 0,
  active = [],
  pointLabels = false,
  scan = null,
  dim = false,
  opacity = 1,
}) => {
  const h = (width * CAR_VB.h) / CAR_VB.w;
  const sw = (STROKE * CAR_VB.w) / width;
  const stroke = dim ? C.faint : C.text;
  const s1 = Math.min(1, draw / 0.45);
  const s2 = Math.max(0, Math.min(1, (draw - 0.35) / 0.35));
  const s3 = Math.max(0, Math.min(1, (draw - 0.65) / 0.35));

  return (
    <svg
      viewBox={`0 0 ${CAR_VB.w} ${CAR_VB.h}`}
      width={width}
      height={h}
      style={{ overflow: "visible", opacity }}
    >
      <g>
        <DrawPath d={BODY} p={s1} stroke={stroke} width={sw} />
        <DrawPath d={UNDER} p={s1} stroke={stroke} width={sw} />
        <Wheel cx={110} spin={spin} p={s2} stroke={stroke} />
        <Wheel cx={310} spin={spin} p={s2} stroke={stroke} />
        <DrawPath d={BELT} p={s2} stroke={stroke} width={sw * 0.8} />
        <DrawPath d={GLASS_REAR} p={s2} stroke={stroke} width={sw * 0.8} />
        <DrawPath d={GLASS_FRONT} p={s2} stroke={stroke} width={sw * 0.8} />
        {[DOOR_A, DOOR_B, DOOR_C].map((d, i) => (
          <DrawPath key={i} d={d} p={s3} stroke={stroke} width={sw * 0.6} />
        ))}
        <DrawPath d={DOOR_SPLIT_1} p={s3} stroke={stroke} width={sw * 0.6} />
        <DrawPath d={DOOR_SPLIT_2} p={s3} stroke={stroke} width={sw * 0.6} />
        <DrawPath d={HANDLE_1} p={s3} stroke={stroke} width={sw * 0.7} />
        <DrawPath d={HANDLE_2} p={s3} stroke={stroke} width={sw * 0.7} />
        <DrawPath d={MIRROR} p={s3} stroke={stroke} width={sw * 0.7} />
        <DrawPath d={LAMP_FRONT} p={s3} stroke={stroke} width={sw * 0.9} />
        <DrawPath d={LAMP_REAR} p={s3} stroke={stroke} width={sw * 0.9} />
        <DrawPath d={SILL} p={s3} stroke={stroke} width={sw * 0.5} />
      </g>

      {scan !== null ? (
        <line
          x1={scan * CAR_VB.w}
          y1={6}
          x2={scan * CAR_VB.w}
          y2={CAR_VB.h - 8}
          stroke={C.accent}
          strokeWidth={sw * 1.2}
        />
      ) : null}

      {active.map((id) => {
        const pt = POINTS[id];
        return (
          <g key={id}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={11}
              fill={C.accent}
              fillOpacity={0.18}
              stroke={C.accent}
              strokeWidth={sw}
            />
            <line
              x1={pt.x - 4}
              y1={pt.y}
              x2={pt.x + 4}
              y2={pt.y}
              stroke={C.accent}
              strokeWidth={sw}
            />
            <line
              x1={pt.x}
              y1={pt.y - 4}
              x2={pt.x}
              y2={pt.y + 4}
              stroke={C.accent}
              strokeWidth={sw}
            />
            {pointLabels ? (
              <g>
                <line
                  x1={pt.x}
                  y1={pt.y + (pt.ly > pt.y ? 12 : -12)}
                  x2={pt.lx}
                  y2={pt.ly + (pt.ly > pt.y ? -14 : 6)}
                  stroke={C.accent}
                  strokeWidth={sw * 0.6}
                />
              <text
                x={pt.lx}
                y={pt.ly}
                fill={C.accent}
                textAnchor="middle"
                style={{
                  fontFamily: MONO,
                  fontSize: 13,
                  letterSpacing: "0.12em",
                }}
              >
                {pt.label}
              </text>
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

const FRONT_VB = { w: 300, h: 190 };
const F_BODY =
  "M 24 164 L 24 118 C 24 110 30 104 40 100 L 60 93 L 86 48 C 92 36 104 30 118 30 L 182 30 C 196 30 208 36 214 48 L 240 93 L 260 100 C 270 104 276 110 276 118 L 276 164";
const F_UNDER = "M 24 164 L 276 164";
const F_GLASS = "M 92 92 L 110 44 L 190 44 L 208 92 Z";
const F_HOOD = "M 62 100 L 238 100";
const F_BUMPER = "M 34 142 L 266 142";
const F_LAMP_L = "M 44 112 L 86 112 L 86 126 L 44 126 Z";
const F_LAMP_R = "M 256 112 L 214 112 L 214 126 L 256 126 Z";
const F_GRILL = "M 96 112 L 204 112 L 204 128 L 96 128 Z";

/** Vista frontal, usada no Vehicle Passport. */
export const LineCarFront: React.FC<{
  width: number;
  draw?: number;
  opacity?: number;
}> = ({ width, draw = 1, opacity = 1 }) => {
  const h = (width * FRONT_VB.h) / FRONT_VB.w;
  const sw = (STROKE * FRONT_VB.w) / width;
  const s1 = Math.min(1, draw / 0.5);
  const s2 = Math.max(0, Math.min(1, (draw - 0.4) / 0.6));
  return (
    <svg
      viewBox={`0 0 ${FRONT_VB.w} ${FRONT_VB.h}`}
      width={width}
      height={h}
      style={{ overflow: "visible", opacity }}
    >
      <DrawPath d={F_BODY} p={s1} width={sw} />
      <DrawPath d={F_UNDER} p={s1} width={sw} />
      <DrawPath d={F_GLASS} p={s2} width={sw * 0.8} />
      <DrawPath d={F_HOOD} p={s2} width={sw * 0.7} />
      <DrawPath d={F_BUMPER} p={s2} width={sw * 0.7} />
      <DrawPath d={F_LAMP_L} p={s2} width={sw * 0.7} />
      <DrawPath d={F_LAMP_R} p={s2} width={sw * 0.7} />
      <DrawPath d={F_GRILL} p={s2} width={sw * 0.7} />
    </svg>
  );
};

/** Carro miniatura que percorre trilhos e escadas. */
export const MiniCar: React.FC<{
  width: number;
  spin?: number;
  color?: string;
}> = ({ width, spin = 0, color = C.text }) => {
  const h = (width * CAR_VB.h) / CAR_VB.w;
  const sw = (STROKE * CAR_VB.w) / width;
  return (
    <svg
      viewBox={`0 0 ${CAR_VB.w} ${CAR_VB.h}`}
      width={width}
      height={h}
      style={{ overflow: "visible" }}
    >
      <DrawPath d={BODY} stroke={color} width={sw} />
      <DrawPath d={UNDER} stroke={color} width={sw} />
      <DrawPath d={BELT} stroke={color} width={sw * 0.8} />
      {[110, 310].map((cx) => (
        <g key={cx}>
          <circle
            cx={cx}
            cy={112}
            r={34}
            fill="none"
            stroke={color}
            strokeWidth={sw}
          />
          <g transform={`rotate(${spin} ${cx} 112)`}>
            <line
              x1={cx - 30}
              y1={112}
              x2={cx + 30}
              y2={112}
              stroke={color}
              strokeWidth={sw * 0.7}
            />
            <line
              x1={cx}
              y1={82}
              x2={cx}
              y2={142}
              stroke={color}
              strokeWidth={sw * 0.7}
            />
          </g>
        </g>
      ))}
    </svg>
  );
};
