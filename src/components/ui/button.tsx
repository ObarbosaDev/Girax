import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * O único botão da Girax (DESIGN.md, seção 5). Acrescente uma variante aqui em vez de criar outro estilo.
 * - primario: dourado de metal, a ação principal. Texto escuro (9,7:1 de contraste).
 * - secundario: vidro com borda de prata.
 * - texto: fantasma, para ações de apoio.
 * Altura de 48 px, o alvo de toque mínimo. O rótulo diz o resultado e não leva seta.
 */
const estilos = cva(
  "inline-flex items-center justify-center gap-1 rounded-sm font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color] duration-150 active:translate-y-px active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:translate-y-0",
  {
    variants: {
      variante: {
        primario: "bg-acento text-sobre-acento hover:bg-acento-hover",
        secundario: "border border-linha-forte bg-superficie-2 text-tinta hover:bg-superficie-3 hover:border-tinta-fraca",
        texto: "text-tinta-muda hover:bg-vidro hover:text-tinta",
      },
      tamanho: {
        padrao: "h-6 px-3 text-corpo",
        pequeno: "h-5 px-2 text-rotulo",
      },
    },
    defaultVariants: { variante: "primario", tamanho: "padrao" },
  },
);

export type PropriedadesDoBotao = ComponentProps<"button"> & VariantProps<typeof estilos>;

export function Botao({ variante, tamanho, className, type = "button", ...resto }: PropriedadesDoBotao) {
  return <button type={type} className={cn(estilos({ variante, tamanho }), className)} {...resto} />;
}

/** Link com a aparência do botão: para navegar, não para agir. Mesmos estilos, nenhum estilo novo. */
export function BotaoLink({
  variante,
  tamanho,
  className,
  ...resto
}: ComponentProps<typeof Link> & VariantProps<typeof estilos>) {
  return <Link className={cn(estilos({ variante, tamanho }), className)} {...resto} />;
}
