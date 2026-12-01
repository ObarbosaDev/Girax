import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { classificarPlaca, formatarPlaca } from "@/modules/veiculos/placa";

export type TamanhoDaPlaca = "sm" | "md" | "lg" | "xl";

function Emblema() {
  return (
    <svg className="emblema" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="12" cy="12" r="9" strokeWidth="1.6" />
      <path d="M3 12h18M12 3c3 2.6 3 15.4 0 18M12 3c-3 2.6-3 15.4 0 18" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Placa do veículo, desenhada pelo tipo (DESIGN.md, seção 7):
 * - Mercosul (ABC1D23): faixa azul com bandeira, BRASIL e emblema.
 * - Prata, a antiga (ABC-1234): metal escovado, caracteres em relevo, moldura e furos.
 * O quinto caractere decide. Antes disso a placa fica em branco, mostrando o que já foi digitado.
 * Troca de tipo remonta o elemento, e a placa "vira" (animação em instrumentos.css).
 *
 * As placas usam as cores reais: é conteúdo, não interface.
 */
export function Placa({
  valor,
  tamanho = "md",
  local,
  className,
}: {
  valor: string;
  tamanho?: TamanhoDaPlaca;
  /** Cidade e UF no alto da placa prata, como "VITÓRIA - ES". */
  local?: string;
  className?: string;
}) {
  const { texto, tipo } = classificarPlaca(valor);
  const base = cn("placa", `p-${tamanho}`, className);

  if (tipo === "mercosul") {
    return (
      <Fragment key="mercosul">
        <span role="img" aria-label={`Placa ${texto}, padrão Mercosul`} className={cn(base, "mercosul")}>
          <span className="faixaazul">
            <span className="bandeira" />
            <b>BRASIL</b>
            <Emblema />
          </span>
          <span className="holo" />
          <span className="t">{texto}</span>
        </span>
      </Fragment>
    );
  }

  if (tipo === "antiga") {
    const exibida = formatarPlaca(texto, "antiga");
    return (
      <Fragment key="antiga">
        <span role="img" aria-label={`Placa ${exibida}, padrão antigo, prata`} className={cn(base, "antiga")}>
          <span className="moldura" />
          <span className="furo e" />
          <span className="furo d" />
          {local ? <span className="local">{local}</span> : null}
          <span className="t">{exibida}</span>
        </span>
      </Fragment>
    );
  }

  const restante = "•".repeat(Math.max(0, 7 - texto.length));
  return (
    <Fragment key="vazia">
      <span role="img" aria-label={texto ? `Placa em branco, digitado ${texto}` : "Placa em branco"} className={cn(base, "vazia")}>
        <span className="t">
          {texto ? (
            <span>
              <i>{texto}</i>
              {restante}
            </span>
          ) : (
            <span>ABC1D23</span>
          )}
        </span>
      </span>
    </Fragment>
  );
}
