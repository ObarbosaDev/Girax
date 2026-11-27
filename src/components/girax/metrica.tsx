import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Rótulo em mono, número grande e uma linha de contexto (DESIGN.md, seção 8.3).
 * `destaque` usa o nível Display no desktop: reservado à tela de resultado.
 */
export function Metrica({
  rotulo,
  children,
  contexto,
  destaque = false,
  tom = "tinta",
  className,
}: {
  rotulo: string;
  children: ReactNode;
  contexto?: ReactNode;
  destaque?: boolean;
  tom?: "tinta" | "acento" | "bom";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="rotulo text-tinta-muda">{rotulo}</p>
      <p
        className={cn(
          "metrica mt-1",
          destaque && "lg:display",
          tom === "tinta" && "text-tinta",
          tom === "acento" && "text-acento-texto",
          tom === "bom" && "text-bom",
        )}
      >
        {children}
      </p>
      {contexto ? <p className="mt-1 text-tinta-muda">{contexto}</p> : null}
    </div>
  );
}
