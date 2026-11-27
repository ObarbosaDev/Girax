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
  caracteres,
  className,
}: {
  rotulo: string;
  children: ReactNode;
  contexto?: ReactNode;
  destaque?: boolean;
  tom?: "tinta" | "acento" | "bom";
  /**
   * Quantidade de caracteres do número exibido. Quando informada, o número encolhe para caber
   * na largura disponível e nunca passa do tamanho do nível (48 px, ou 144 px com `destaque`).
   */
  caracteres?: number;
  className?: string;
}) {
  return (
    <div className={cn("@container min-w-0", className)}>
      <p className="rotulo text-tinta-muda">{rotulo}</p>
      <p
        className={cn(
          "metrica mt-1 whitespace-nowrap [--tam-max:48px]",
          destaque && "lg:[--tam-max:144px]",
          tom === "tinta" && "text-tinta",
          tom === "acento" && "text-acento-texto",
          tom === "bom" && "text-bom",
        )}
        style={
          caracteres
            ? ({
                "--n": caracteres,
                fontSize: "min(var(--tam-max), calc(100cqw / (var(--n) * 0.58)))",
                lineHeight: 1,
              } as React.CSSProperties)
            : undefined
        }
      >
        {children}
      </p>
      {contexto ? <p className="mt-1 text-tinta-muda">{contexto}</p> : null}
    </div>
  );
}
