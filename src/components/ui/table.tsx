import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Tabela: padrão para dado denso (DESIGN.md, seção 6.2). Linha de 48 px, só filete entre linhas. */
export function Tabela({ className, ...resto }: ComponentProps<"table">) {
  return <table className={cn("w-full border-collapse text-left", className)} {...resto} />;
}

export function CabecalhoDaTabela(props: ComponentProps<"thead">) {
  return <thead {...props} />;
}

export function CorpoDaTabela(props: ComponentProps<"tbody">) {
  return <tbody {...props} />;
}

export function LinhaDaTabela({ className, ...resto }: ComponentProps<"tr">) {
  return <tr className={cn("h-6 border-b border-linha", className)} {...resto} />;
}

/** Cabeçalho de coluna, no nível Rótulo. Use `numerica` para alinhar valores à direita. */
export function TituloDeColuna({
  className,
  numerica,
  ...resto
}: ComponentProps<"th"> & { numerica?: boolean }) {
  return (
    <th
      scope="col"
      className={cn("rotulo px-2 text-tinta-muda first:pl-0 last:pr-0", numerica && "text-right", className)}
      {...resto}
    />
  );
}

export function CelulaDaTabela({
  className,
  numerica,
  ...resto
}: ComponentProps<"td"> & { numerica?: boolean }) {
  return (
    <td
      className={cn("px-2 first:pl-0 last:pr-0", numerica && "numeral text-right", className)}
      {...resto}
    />
  );
}
