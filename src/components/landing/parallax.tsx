"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Desloca o conteúdo um pouco mais devagar que a rolagem, para a prévia do painel parecer ter profundidade.
 * Respeita `prefers-reduced-motion`: sem movimento, o conteúdo fica parado.
 */
export function ComParallax({ children, distancia = 72 }: { children: ReactNode; distancia?: number }) {
  const alvo = useRef<HTMLDivElement>(null);
  const reduzido = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: alvo, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distancia / 2, -distancia]);

  return (
    <div ref={alvo}>
      <motion.div style={reduzido ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}
