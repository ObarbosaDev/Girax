import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, TYPE } from "../theme";
import { MONO } from "../fonts";

/**
 * Cartao de desenho tecnico: cantos vivos, 1 px de borda,
 * marcas de canto em L de 16 px. Em destaque, as marcas ficam accent.
 */
export const CornerCard: React.FC<{
  w: number | string;
  h: number | string;
  start?: number;
  accent?: boolean;
  fill?: string;
  border?: string;
  mark?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  dim?: boolean;
}> = ({
  w,
  h,
  start = 0,
  accent = false,
  fill = C.surface,
  border = C.border,
  mark = 16,
  style,
  children,
  dim = false,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const markColor = accent ? C.accent : dim ? C.border : C.borderStrong;
  const L = mark;
  const corner = (
    pos: React.CSSProperties,
    a: React.CSSProperties,
    b: React.CSSProperties
  ) => (
    <div style={{ position: "absolute", ...pos }}>
      <div
        style={{
          position: "absolute",
          backgroundColor: markColor,
          width: L * p,
          height: 2,
          ...a,
        }}
      />
      <div
        style={{
          position: "absolute",
          backgroundColor: markColor,
          width: 2,
          height: L * p,
          ...b,
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        backgroundColor: fill,
        border: `1px solid ${border}`,
        borderRadius: 0,
        opacity: p,
        boxSizing: "border-box",
        ...style,
      }}
    >
      {corner({ left: -1, top: -1 }, { left: 0, top: 0 }, { left: 0, top: 0 })}
      {corner(
        { right: -1, top: -1 },
        { right: 0, top: 0 },
        { right: 0, top: 0 }
      )}
      {corner(
        { left: -1, bottom: -1 },
        { left: 0, bottom: 0 },
        { left: 0, bottom: 0 }
      )}
      {corner(
        { right: -1, bottom: -1 },
        { right: 0, bottom: 0 },
        { right: 0, bottom: 0 }
      )}
      {children}
    </div>
  );
};

/**
 * Selo de honestidade. Todo valor ilustrativo entra acompanhado dele.
 */
export const HonestyPill: React.FC<{
  kind: "SIMULACAO" | "HIPOTESE";
  note?: string;
  start?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ kind, note, start = 0, size = TYPE.monoSmall, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE,
  });
  const label = kind === "SIMULACAO" ? "SIMULAÇÃO" : "HIPÓTESE";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: `${size * 0.42}px ${size * 0.8}px`,
        border: `1px solid ${C.borderStrong}`,
        borderRadius: 0,
        color: C.muted,
        fontFamily: MONO,
        fontSize: size,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        opacity: p,
        transform: `translateY(${(1 - p) * 8}px)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span
        style={{
          width: size * 0.34,
          height: size * 0.34,
          backgroundColor: C.muted,
        }}
      />
      {note ? `${label} · ${note}` : label}
    </div>
  );
};

/** Chip mono pequeno, usado nas lajes e nos checklists. */
export const Chip: React.FC<{
  label: string;
  start?: number;
  on?: boolean;
  size?: number;
  style?: React.CSSProperties;
}> = ({ label, start = 0, on = false, size = 16, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        padding: `${size * 0.4}px ${size * 0.7}px`,
        border: `1px solid ${on ? C.accent : C.border}`,
        backgroundColor: on ? C.surface2 : "transparent",
        color: on ? C.accent : C.faint,
        fontFamily: MONO,
        fontSize: size,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        opacity: p,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {label}
    </div>
  );
};
