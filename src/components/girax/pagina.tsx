import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Área de conteúdo de uma tela do app: largura máxima e margens do DESIGN.md. */
export function Pagina({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className={cn("mx-auto flex w-full max-w-[1184px] flex-col gap-3 px-2 py-3 md:gap-4 md:px-4 md:py-4 lg:px-5", className)}>
      {children}
    </main>
  );
}

/** Cabeçalho de tela: contexto em cima, título abaixo e a ação principal à direita. */
export function CabecalhoDaPagina({
  rotulo,
  titulo,
  acao,
}: {
  rotulo: string;
  titulo: string;
  acao?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-rotulo font-medium text-tinta-fraca">{rotulo}</p>
        <h1 className="truncate font-display text-[44px] leading-[44px] font-extrabold text-tinta" title={titulo}>
          {titulo}
        </h1>
      </div>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </header>
  );
}
