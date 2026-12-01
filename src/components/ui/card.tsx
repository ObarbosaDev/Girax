import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Cartão: um painel elevado para agrupar UM bloco (formulário, resumo, lista). Raio de 22 px, filete
 * e sombra de camada. Nunca use como fileira de cartões iguais (DESIGN.md, seção 8).
 * `destaque` ilumina a borda em dourado: no máximo um por tela.
 */
export function Cartao({
  destaque = false,
  className,
  ...resto
}: ComponentProps<"section"> & { destaque?: boolean }) {
  return (
    <section
      className={cn(
        "relative rounded-lg border border-linha bg-superficie p-3 md:p-4",
        destaque && "border-acento/45",
        className,
      )}
      {...resto}
    />
  );
}

export function TituloDoCartao({ className, ...resto }: ComponentProps<"h2">) {
  return <h2 className={cn("flex items-center gap-1 text-[18px] leading-6 font-semibold text-tinta", className)} {...resto} />;
}

export function CorpoDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-2", className)} {...resto} />;
}

/** Faixa de ações no pé do cartão, separada por um filete. */
export function AcoesDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-3 flex flex-wrap items-center gap-2 border-t border-linha pt-3", className)} {...resto} />;
}
