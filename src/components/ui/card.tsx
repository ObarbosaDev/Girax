import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Painel: superfície preenchida com o canto superior direito cortado, separada do fundo só por tom (sem borda).
 * Agrupa UM bloco (formulário, resumo, lista). Nunca use como fileira de painéis iguais (DESIGN.md, seção 8).
 * `destaque` põe uma barra dourada no topo: no máximo um por tela.
 */
export function Cartao({
  destaque = false,
  className,
  ...resto
}: ComponentProps<"section"> & { destaque?: boolean }) {
  return (
    <section
      className={cn("painel relative p-3 md:p-4", destaque && "border-t-[4px] border-acento", className)}
      {...resto}
    />
  );
}

export function TituloDoCartao({ className, ...resto }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn("flex items-center gap-1 font-display text-[28px] leading-[28px] font-extrabold text-tinta", className)}
      {...resto}
    />
  );
}

export function CorpoDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-2", className)} {...resto} />;
}

/** Faixa de ações no pé do painel, separada por um filete. */
export function AcoesDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("mt-3 flex flex-wrap items-center gap-2 border-t border-linha pt-3", className)} {...resto} />;
}
