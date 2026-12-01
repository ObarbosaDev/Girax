import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Visual de controle compartilhado por Entrada, AreaDeTexto e Selecao. Borda com mais de 3:1 de contraste,
 * foco com anel dourado (DESIGN.md, seção 12) e erro marcado por borda forte, sempre com texto e ícone ao lado.
 */
export const estiloDeControle =
  "w-full rounded-sm border border-linha-controle bg-superficie-2 px-2 text-tinta shadow-[0_1px_3px_rgba(0,0,0,0.25)_inset] transition-[border-color,box-shadow] placeholder:text-tinta-fraca hover:border-tinta-fraca focus:border-acento focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--acento)_22%,transparent)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-tinta aria-[invalid=true]:shadow-[0_0_0_4px_color-mix(in_oklab,var(--tinta)_10%,transparent)]";

/** Campo de texto. Altura de 48 px, o alvo de toque mínimo. Use dentro de `Campo` para rótulo e erro. */
export function Entrada({ className, type = "text", ...resto }: ComponentProps<"input">) {
  return <input type={type} className={cn(estiloDeControle, "h-6", className)} {...resto} />;
}

export function AreaDeTexto({ className, ...resto }: ComponentProps<"textarea">) {
  return <textarea className={cn(estiloDeControle, "min-h-[96px] py-1", className)} {...resto} />;
}
