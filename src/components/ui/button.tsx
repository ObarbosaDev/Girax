import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A tecla: o único botão da Girax (DESIGN.md, seção 5). Retângulo com o canto inferior direito cortado, como
 * uma tecla de painel de instrumentos, com o rótulo em tipo condensado. Só preenchimento, sem contorno
 * (a borda não acompanha o corte) e sem ícone. O rótulo diz o resultado.
 * - primario: dourado sólido, a ação principal. Texto escuro (9,7:1 de contraste).
 * - secundario: grafite sólido.
 * - texto: só o rótulo, para ações de apoio.
 * Altura de 48 px, o alvo de toque mínimo. O foco é um traço por dentro, porque o corte esconderia o de fora.
 */
const estilos = cva(
  "tecla inline-flex items-center justify-center gap-1 font-display font-bold tracking-[0.02em] whitespace-nowrap select-none transition-colors duration-150 focus-visible:outline-offset-[-6px] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0",
  {
    variants: {
      variante: {
        primario: "bg-acento text-sobre-acento hover:bg-acento-hover focus-visible:outline-sobre-acento",
        secundario: "bg-superficie-3 text-tinta hover:bg-linha-forte focus-visible:outline-tinta",
        texto: "bg-transparent text-tinta-muda underline-offset-4 hover:text-tinta hover:underline [clip-path:none] focus-visible:outline-offset-2",
      },
      tamanho: {
        padrao: "h-6 px-3 text-[20px] leading-[20px]",
        pequeno: "h-5 px-2 text-[17px] leading-[17px] [--chanfro:8px]",
      },
    },
    defaultVariants: { variante: "primario", tamanho: "padrao" },
  },
);

export type PropriedadesDoBotao = ComponentProps<"button"> & VariantProps<typeof estilos>;

export function Botao({ variante, tamanho, className, type = "button", ...resto }: PropriedadesDoBotao) {
  return <button type={type} className={cn(estilos({ variante, tamanho }), className)} {...resto} />;
}

/** Link com a aparência da tecla: para navegar, não para agir. Mesmos estilos, nenhum estilo novo. */
export function BotaoLink({
  variante,
  tamanho,
  className,
  ...resto
}: ComponentProps<typeof Link> & VariantProps<typeof estilos>) {
  return <Link className={cn(estilos({ variante, tamanho }), className)} {...resto} />;
}
