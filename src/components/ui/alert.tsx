import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Icone, type NomeDeIcone } from "./icone";

/**
 * Aviso em linha: uma barra grossa à esquerda, ícone, título e texto. O tom nunca é só cor: o ícone e o título
 * dizem o que é (DESIGN.md, seção 2). `erro` usa role="alert"; os demais, role="status".
 */
const estilos = cva("grid grid-cols-[auto_1fr] gap-2 border-l-[4px] bg-superficie-2 p-2", {
  variants: {
    tom: {
      informacao: "border-linha-forte",
      atencao: "border-acento",
      erro: "border-tinta",
      sucesso: "border-acento",
    },
  },
  defaultVariants: { tom: "informacao" },
});

const ICONE: Record<NonNullable<VariantProps<typeof estilos>["tom"]>, NomeDeIcone> = {
  informacao: "info",
  atencao: "alerta",
  erro: "alerta",
  sucesso: "check",
};

export type PropriedadesDoAviso = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof estilos> & { titulo: string };

export function Aviso({ tom = "informacao", titulo, className, children, ...resto }: PropriedadesDoAviso) {
  const tomFinal = tom ?? "informacao";
  return (
    <div role={tomFinal === "erro" ? "alert" : "status"} className={cn(estilos({ tom: tomFinal }), className)} {...resto}>
      <Icone nome={ICONE[tomFinal]} className="mt-[2px] text-acento-texto" />
      <div>
        <p className="font-semibold text-tinta">{titulo}</p>
        {children ? <div className="mt-[2px] text-tinta-muda">{children}</div> : null}
      </div>
    </div>
  );
}
