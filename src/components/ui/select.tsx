import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { estiloDeControle } from "./input";

/**
 * Seleção nativa, estilizada. O seletor nativo é de propósito: abre o painel do sistema no celular,
 * que é o melhor controle para o mecânico. Para listas com busca, usaremos Radix depois.
 */
export function Selecao({ className, children, ...resto }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(estiloDeControle, "h-6 appearance-none pr-5", className)} {...resto}>
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute top-1/2 right-2 h-2 w-2 -translate-y-1/2 text-tinta-muda"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M3 6l5 5 5-5" />
      </svg>
    </div>
  );
}
