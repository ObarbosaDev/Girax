import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Rótulo, número grande e uma linha de contexto (DESIGN.md, seção 5).
 * Com `caracteres`, o número encolhe para caber na largura e nunca passa do tamanho do nível.
 * `tom="acento"` aplica o dourado de metal.
 */
export function Metrica({
  rotulo,
  children,
  contexto,
  tom = "tinta",
  caracteres,
  className,
}: {
  rotulo: string;
  children: ReactNode;
  contexto?: ReactNode;
  tom?: "tinta" | "acento";
  caracteres?: number;
  className?: string;
}) {
  return (
    <div className={cn("@container min-w-0", className)}>
      <p className="text-rotulo font-semibold text-tinta-muda">{rotulo}</p>
      <p
        className={cn("metrica mt-1 whitespace-nowrap [--tam-max:48px]", tom === "acento" ? "texto-ouro" : "text-tinta")}
        style={
          caracteres
            ? ({
                "--n": caracteres,
                fontSize: "min(var(--tam-max), calc(100cqw / (var(--n) * 0.58)))",
                lineHeight: 1,
              } as CSSProperties)
            : undefined
        }
      >
        {children}
      </p>
      {contexto ? <p className="mt-1 text-tinta-muda">{contexto}</p> : null}
    </div>
  );
}
