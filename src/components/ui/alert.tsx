import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Aviso em linha. O tom nunca é a única pista: o título sempre diz o que é (DESIGN.md, seção 10).
 * `erro` usa role="alert" (anunciado na hora); os demais usam role="status".
 */
const estilos = cva("border-l-2 pl-3", {
  variants: {
    tom: {
      informacao: "border-linha-controle",
      atencao: "border-acento-texto",
      erro: "border-ruim",
      sucesso: "border-bom",
    },
  },
  defaultVariants: { tom: "informacao" },
});

const COR_DO_TITULO = {
  informacao: "text-tinta",
  atencao: "text-acento-texto",
  erro: "text-ruim",
  sucesso: "text-bom",
} as const;

export type PropriedadesDoAviso = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof estilos> & { titulo: string };

export function Aviso({ tom = "informacao", titulo, className, children, ...resto }: PropriedadesDoAviso) {
  const tomFinal = tom ?? "informacao";
  return (
    <div role={tomFinal === "erro" ? "alert" : "status"} className={cn(estilos({ tom: tomFinal }), className)} {...resto}>
      <p className={cn("rotulo", COR_DO_TITULO[tomFinal])}>{titulo}</p>
      {children ? <div className="mt-1 text-tinta-muda">{children}</div> : null}
    </div>
  );
}
