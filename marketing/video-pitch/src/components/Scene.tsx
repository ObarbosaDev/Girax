import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, GRID, GRID_OPACITY } from "../theme";

/** Grade tecnica de 48 px. Sempre presente, quase invisivel. */
export const TechGrid: React.FC<{ opacity?: number }> = ({
  opacity = GRID_OPACITY,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `linear-gradient(to right, ${C.text} 1px, transparent 1px), linear-gradient(to bottom, ${C.text} 1px, transparent 1px)`,
      backgroundSize: `${GRID}px ${GRID}px`,
    }}
  />
);

export const Scene: React.FC<{
  children?: React.ReactNode;
  grid?: number;
}> = ({ children, grid }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <TechGrid opacity={grid} />
    {children}
  </AbsoluteFill>
);

/** Camada SVG do tamanho do quadro, para o line art. */
export const Board: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <AbsoluteFill style={style}>
    <svg
      viewBox="0 0 1920 1080"
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0 }}
    >
      {children}
    </svg>
  </AbsoluteFill>
);

/** Corte seco: mostra os filhos na janela de frames, sem deslocar o tempo. */
export const Cut: React.FC<{
  from: number;
  to: number;
  children?: React.ReactNode;
}> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  return <>{children}</>;
};
