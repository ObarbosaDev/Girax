import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Cartão: uma superfície para agrupar UM bloco (formulário, painel de detalhe, resumo).
 * Nunca use como fileira de cartões iguais: DESIGN.md, seção 6.1.
 * `destaque` acrescenta a marca de canto em L, a assinatura do sistema. No máximo um por tela.
 */
export function Cartao({
  destaque = false,
  className,
  children,
  ...resto
}: ComponentProps<"section"> & { destaque?: boolean }) {
  return (
    <section
      className={cn(
        "relative rounded-sm border border-linha bg-superficie p-3 md:p-4",
        destaque && "border-linha-controle",
        className,
      )}
      {...resto}
    >
      {destaque ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-2 w-2 border-t-2 border-l-2 border-acento"
        />
      ) : null}
      {children}
    </section>
  );
}

export function TituloDoCartao({ className, ...resto }: ComponentProps<"h2">) {
  return <h2 className={cn("rotulo text-tinta-muda", className)} {...resto} />;
}

export function CorpoDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-2", className)} {...resto} />;
}

/** Faixa de ações no pé do cartão, separada por um filete. */
export function AcoesDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-3 flex flex-wrap items-center gap-2 border-t border-linha pt-3", className)} {...resto} />;
}
