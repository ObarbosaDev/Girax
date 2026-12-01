import type { ReactNode } from "react";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { cn } from "@/lib/utils";

export type TomDaCapa = "prata" | "grafite" | "ouro";

/** Cor chapada da capa e o tom do ícone gigante, um degrau acima ou abaixo do fundo. Sem degradê. */
const TONS: Record<TomDaCapa, { fundo: string; icone: string; texto: string }> = {
  prata: { fundo: "bg-[#d9dde1]", icone: "text-[#c3c9cf]", texto: "text-[#0b0d10]" },
  grafite: { fundo: "bg-[#1a1d22]", icone: "text-[#2b3038]", texto: "text-[#f5f6f7]" },
  ouro: { fundo: "bg-[#d4af37]", icone: "text-[#e2c04f]", texto: "text-[#0b0c0f]" },
};

const SEQUENCIA: readonly TomDaCapa[] = ["grafite", "prata", "ouro", "prata", "grafite"];

/** Tom da capa pela posição na prateleira, para a fileira alternar sem repetir cor ao lado. */
export const tomDaPosicao = (i: number): TomDaCapa => SEQUENCIA[i % SEQUENCIA.length];

/**
 * Capa de cartão, como a capa de um álbum: um bloco de cor chapada com o ícone do assunto em tamanho gigante,
 * cortado na quina. O que vier de filho fica por cima, no canto inferior esquerdo.
 */
export function Capa({
  icone,
  tom = "grafite",
  miniatura = false,
  className,
  children,
}: {
  icone: NomeDeIcone;
  tom?: TomDaCapa;
  /** Capa pequena: o ícone aparece inteiro, sem corte. */
  miniatura?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const t = TONS[tom];
  return (
    <div className={cn("relative isolate flex min-h-[120px] items-end overflow-hidden p-2", t.fundo, t.texto, className)}>
      <Icone nome={icone} aria-hidden="true" className={cn(miniatura ? "absolute inset-[6px] -z-10 size-[calc(100%-12px)]" : "absolute -top-2 -right-4 -z-10 size-[148px] -rotate-6", t.icone)} />
      {children}
    </div>
  );
}
