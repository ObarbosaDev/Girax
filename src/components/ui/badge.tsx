import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Selo de estado. A cor nunca é a única pista: o texto sempre diz o estado (DESIGN.md, seção 10).
 * `detectado` e `bom` ficam separados de propósito: dinheiro detectado nunca se mistura com realizado (RN-02).
 */
const estilos = cva("rotulo inline-flex items-center rounded-sm border px-1 whitespace-nowrap", {
  variants: {
    tom: {
      neutro: "border-linha-controle text-tinta-muda",
      detectado: "border-acento-texto bg-acento-suave text-acento-texto",
      bom: "border-bom text-bom",
      ruim: "border-ruim text-ruim",
    },
  },
  defaultVariants: { tom: "neutro" },
});

export type PropriedadesDoSelo = ComponentProps<"span"> & VariantProps<typeof estilos>;

export function Selo({ tom, className, ...resto }: PropriedadesDoSelo) {
  return <span className={cn(estilos({ tom }), className)} {...resto} />;
}
