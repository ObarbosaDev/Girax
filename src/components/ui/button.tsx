import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * O único botão da Girax (DESIGN.md, seção 8.2). Não crie um segundo estilo de botão:
 * acrescente uma variante aqui. Altura de 48 px, que é o alvo de toque mínimo.
 */
const estilos = cva(
  "rotulo inline-flex h-6 items-center justify-center gap-1 rounded-sm px-3 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variante: {
        primario: "bg-acento text-sobre-acento hover:bg-acento-texto",
        secundario: "border border-linha-controle bg-transparent text-tinta hover:bg-superficie-2",
        texto: "px-0 text-acento-texto underline-offset-4 hover:underline",
      },
    },
    defaultVariants: { variante: "primario" },
  },
);

export type PropriedadesDoBotao = ComponentProps<"button"> & VariantProps<typeof estilos>;

export function Botao({ variante, className, type = "button", ...resto }: PropriedadesDoBotao) {
  return <button type={type} className={cn(estilos({ variante }), className)} {...resto} />;
}

/** Link com a aparência do botão: para navegar, não para agir. Mesmos estilos, nenhum estilo novo. */
export function BotaoLink({
  variante,
  className,
  ...resto
}: ComponentProps<typeof Link> & VariantProps<typeof estilos>) {
  return <Link className={cn(estilos({ variante }), className)} {...resto} />;
}
