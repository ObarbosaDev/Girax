import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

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
      <label htmlFor={id} className="rotulo text-tinta">
        {rotulo}
        {obrigatorio ? <span className="text-acento-texto"> · obrigatório</span> : null}
      </label>
      {children({
        id,
        "aria-describedby": descricao,
        ...(erro ? { "aria-invalid": true as const } : {}),
      })}
      {dica ? (
        <p id={idDaDica} className="text-tinta-muda">
          {dica}
        </p>
      ) : null}
      {erro ? (
        <p id={idDoErro} className="rotulo text-ruim">
          {erro}
        </p>
      ) : null}
    </div>
  );
}
