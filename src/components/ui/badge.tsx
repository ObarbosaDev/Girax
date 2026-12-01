import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Selo de estado: pílula com ícone e texto. A cor nunca é a única pista (DESIGN.md, seção 2):
 * use sempre um `Icone` e a palavra do estado. `detectado` e `bom` ficam separados de propósito:
 * dinheiro detectado nunca se mistura com realizado (RN-02).
 */
const estilos = cva(
  "inline-flex h-[26px] items-center gap-[6px] rounded-full border px-[10px] text-rotulo whitespace-nowrap [&>svg]:size-[14px]",
  {
    variants: {
      tom: {
        neutro: "border-linha bg-superficie-3 text-tinta-muda",
        detectado: "border-acento/40 bg-acento-suave text-acento-texto",
        bom: "fundo-ouro border-transparent text-sobre-acento",
        ruim: "border-linha-forte bg-superficie-3 text-tinta",
      },
    },
    defaultVariants: { tom: "neutro" },
  },
);

export type PropriedadesDoSelo = ComponentProps<"span"> & VariantProps<typeof estilos>;

export function Selo({ tom, className, ...resto }: PropriedadesDoSelo) {
  return <span className={cn(estilos({ tom }), className)} {...resto} />;
}
