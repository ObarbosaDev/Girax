import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icone } from "./icone";

interface PropriedadesDoControle {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

/**
 * Rótulo, controle, dica e erro ligados entre si para leitores de tela.
 * Uso: <Campo rotulo="Placa">{(p) => <Entrada {...p} />}</Campo>
 */
export function Campo({
  rotulo,
  dica,
  erro,
  obrigatorio = false,
  className,
  children,
}: {
  rotulo: string;
  dica?: string;
  erro?: string;
  obrigatorio?: boolean;
  className?: string;
  children: (controle: PropriedadesDoControle) => ReactNode;
}) {
  const id = useId();
  const idDaDica = dica ? `${id}-dica` : undefined;
  const idDoErro = erro ? `${id}-erro` : undefined;
  const descricao = [idDaDica, idDoErro].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="text-rotulo font-semibold text-tinta">
        {rotulo}
        {obrigatorio ? <span className="font-normal text-acento-texto"> (obrigatório)</span> : null}
      </label>
      {children({
        id,
        "aria-describedby": descricao,
        ...(erro ? { "aria-invalid": true as const } : {}),
      })}
      {dica ? (
        <p id={idDaDica} className="text-rotulo font-normal text-tinta-fraca">
          {dica}
        </p>
      ) : null}
      {erro ? (
        <p id={idDoErro} className="flex items-center gap-1 text-rotulo font-medium text-tinta">
          <Icone nome="alerta" className="size-[16px] text-acento-texto" />
          {erro}
        </p>
      ) : null}
    </div>
  );
}
