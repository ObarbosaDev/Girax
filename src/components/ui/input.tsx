import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Classes de campo compartilhadas por Input, Textarea e Select: um único visual de controle. */
export const estiloDeControle =
  "w-full rounded-sm border border-linha-controle bg-superficie px-2 text-tinta placeholder:text-tinta-fraca disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-ruim";

/** Campo de texto. Altura de 48 px, o alvo de toque mínimo. Use dentro de `Campo` para rótulo e erro. */
export function Entrada({ className, type = "text", ...resto }: ComponentProps<"input">) {
  return <input type={type} className={cn(estiloDeControle, "h-6", className)} {...resto} />;
}

export function AreaDeTexto({ className, ...resto }: ComponentProps<"textarea">) {
  return <textarea className={cn(estiloDeControle, "min-h-[96px] py-1", className)} {...resto} />;
}
