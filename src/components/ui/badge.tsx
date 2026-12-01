import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Etiqueta de estado: retângulo com o canto cortado, como uma etiqueta de peça. Sempre com ícone e a palavra do
 * estado (a cor nunca é a única pista, DESIGN.md seção 2). `detectado` e `bom` ficam separados de propósito:
 * dinheiro detectado nunca se mistura com realizado (RN-02).
 */
const estilos = cva(
  "tecla inline-flex h-[28px] items-center gap-[6px] px-[10px] text-rotulo whitespace-nowrap [--chanfro:7px] [&>svg]:size-[14px]",
  {
    variants: {
      tom: {
        neutro: "bg-superficie-3 text-tinta-muda",
        detectado: "bg-acento-suave text-acento-texto",
        bom: "bg-acento text-sobre-acento",
        ruim: "bg-superficie-3 text-tinta",
      },
    },
    defaultVariants: { tom: "neutro" },
  },
);

export type PropriedadesDoSelo = ComponentProps<"span"> & VariantProps<typeof estilos>;

export function Selo({ tom, className, ...resto }: PropriedadesDoSelo) {
  return <span className={cn(estilos({ tom }), className)} {...resto} />;
}
