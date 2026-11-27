import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Caixa de marcar nativa, com a linha inteira clicável (alvo de 48 px). */
export function CaixaDeMarcar({
  rotulo,
  className,
  ...resto
}: Omit<ComponentProps<"input">, "type" | "children"> & { rotulo: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={id} className={cn("inline-flex min-h-6 cursor-pointer items-center gap-2", className)}>
      <input
        id={id}
        type="checkbox"
        className="h-3 w-3 shrink-0 cursor-pointer rounded-sm accent-acento disabled:cursor-not-allowed disabled:opacity-50"
        {...resto}
      />
      <span>{rotulo}</span>
    </label>
  );
}
