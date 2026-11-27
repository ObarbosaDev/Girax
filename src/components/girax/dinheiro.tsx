import type { ComponentProps } from "react";
import { formatar, type Centavos } from "@/lib/dinheiro";
import { cn } from "@/lib/utils";

/**
 * Único jeito de mostrar valor em reais na interface (DESIGN.md, seção 8.3).
 * Recebe centavos inteiros, formata pela borda (ADR 0003) e usa algarismos tabulares.
 */
export function Dinheiro({
  centavos,
  moeda = "BRL",
  className,
  ...resto
}: { centavos: Centavos; moeda?: string } & Omit<ComponentProps<"span">, "children">) {
  return (
    <span className={cn("numeral whitespace-nowrap", className)} {...resto}>
      {formatar(centavos, moeda)}
    </span>
  );
}
