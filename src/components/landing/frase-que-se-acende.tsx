"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

function Palavra({
  palavra,
  progresso,
  faixa,
  reduzido,
}: {
  palavra: string;
  progresso: MotionValue<number>;
  faixa: [number, number];
  reduzido: boolean;
}) {
  const opacidade = useTransform(progresso, faixa, [0.22, 1]);
  return (
    <motion.span style={reduzido ? undefined : { opacity: opacidade }} className="mr-[0.26em]">
      {palavra}
    </motion.span>
  );
}

/**
 * Frase que se acende palavra por palavra conforme a rolagem. É a ênfase da ideia central da Girax:
 * detectado não é recebido. O texto completo está sempre no HTML, então leitores de tela e quem
 * reduz o movimento leem tudo de uma vez.
 */
export function FraseQueSeAcende({ texto, className }: { texto: string; className?: string }) {
  const alvo = useRef<HTMLParagraphElement>(null);
  const reduzido = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: alvo, offset: ["start 0.85", "end 0.5"] });
  const palavras = texto.split(" ");

  return (
    <p ref={alvo} className={cn("flex flex-wrap", className)}>
      {palavras.map((palavra, i) => (
        <Palavra
          key={`${palavra}-${i}`}
          palavra={palavra}
          progresso={scrollYProgress}
          faixa={[i / palavras.length, (i + 1) / palavras.length]}
          reduzido={reduzido}
        />
      ))}
    </p>
  );
}
