import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * O campo é uma leitura de instrumento: faixa preenchida com a linha embaixo, sem caixa em volta. A linha tem mais
 * de 3:1 de contraste, vira dourada no foco e branca no erro, que vem sempre com texto e ícone ao lado.
 */
export const estiloDeControle =
  "w-full border-0 border-b-[3px] border-linha-controle bg-superficie-2 px-2 text-tinta transition-colors placeholder:text-tinta-fraca hover:border-tinta-fraca focus:border-acento focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-tinta";

/** Campo de texto. Altura de 48 px, o alvo de toque mínimo. Use dentro de `Campo` para rótulo e erro. */
export function Entrada({ className, type = "text", ...resto }: ComponentProps<"input">) {
  return <input type={type} className={cn(estiloDeControle, "h-6", className)} {...resto} />;
}

export function AreaDeTexto({ className, ...resto }: ComponentProps<"textarea">) {
  return <textarea className={cn(estiloDeControle, "min-h-[96px] py-1", className)} {...resto} />;
}
