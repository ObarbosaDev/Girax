import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Área de conteúdo de uma tela do app: largura máxima e margens do DESIGN.md (16, 32 e 64 px). */
export function Pagina({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className={cn("mx-auto flex w-full max-w-[1184px] flex-col gap-6 px-2 py-3 md:gap-8 md:px-4 md:py-6 lg:px-8", className)}>
      {children}
    </main>
  );
}

/** Cabeçalho de tela: rótulo em mono, título no nível Métrica e a ação principal à direita. */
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
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="rotulo text-tinta-muda">{rotulo}</p>
        <h1 className="metrica mt-1 truncate uppercase text-tinta" title={titulo}>
          {titulo}
        </h1>
      </div>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </header>
  );
}
