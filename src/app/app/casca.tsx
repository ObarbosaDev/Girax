import type { ReactNode } from "react";
import { Marca, MarcaComNome } from "@/components/girax/marca";
import { Botao } from "@/components/ui/button";
import { Esqueleto } from "@/components/ui/skeleton";
import { exigirContexto } from "@/lib/sessao";
import type { Papel } from "@/modules/acesso/permissoes";
import { sair } from "./acoes";
import { Navegacao, type ItemDeNavegacao } from "./navegacao";
import { SeletorDeUnidade } from "./seletor-de-unidade";

const ITENS: readonly ItemDeNavegacao[] = [
  { href: "/app", rotulo: "Painel" },
  { href: "/app/veiculos", rotulo: "Veículos" },
  { href: "/diagnostico", rotulo: "Diagnóstico" },
];

const ROTULO_DO_PAPEL: Record<Papel, string> = {
  dono: "Dono",
  gerente: "Gerente",
  consultor: "Consultor",
  mecanico: "Mecânico",
};

/**
 * Casca do app: menu lateral no computador, barra superior e barra inferior no celular.
 * Lê a sessão, então fica atrás de um <Suspense> no layout (Cache Components).
 */
export async function CascaDoApp({ children }: { children: ReactNode }) {
  const { usuario, unidades, unidade } = await exigirContexto();

  const botaoSair = (
    <form action={sair}>
      <Botao type="submit" variante="texto">
        Sair
      </Botao>
    </form>
  );

  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      {/* Computador: menu lateral */}
      <aside className="sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col justify-between border-r border-linha px-2 py-3 lg:flex">
        <div className="flex flex-col gap-4">
          <MarcaComNome />
          <div>
            <p className="rotulo mb-1 text-tinta-fraca">Unidade</p>
            {unidades.length > 1 ? (
              <SeletorDeUnidade unidades={unidades} ativa={unidade.unidadeId} />
            ) : (
              <p className="truncate text-tinta" title={unidade.nome}>
                {unidade.nome}
              </p>
            )}
          </div>
          <Navegacao itens={ITENS} variante="lateral" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-tinta" title={usuario.nome}>
            {usuario.nome}
          </p>
          <p className="truncate text-tinta-muda" title={usuario.email}>
            {usuario.email}
          </p>
          <p className="rotulo mt-1 text-tinta-fraca">{ROTULO_DO_PAPEL[unidade.papel]}</p>
          <div className="mt-1">{botaoSair}</div>
        </div>
      </aside>

      {/* Celular: barra superior */}
      <header className="flex h-7 items-center justify-between gap-2 border-b border-linha px-2 md:px-4 lg:hidden">
        <span className="flex min-w-0 items-center gap-1">
          <Marca tamanho={24} />
          <span className="truncate text-tinta" title={unidade.nome}>
            {unidade.nome}
          </span>
        </span>
        {botaoSair}
      </header>

      <div className="min-w-0 flex-1 pb-10 lg:pb-0">{children}</div>

      {/* Celular: barra inferior, ao alcance do polegar */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-fundo lg:hidden">
        <Navegacao itens={ITENS} variante="inferior" />
      </div>
    </div>
  );
}

/** Esqueleto da casca enquanto a sessão é lida. Tem a forma da casca, para nada pular. */
export function CascaCarregando() {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row" aria-busy="true">
      <div className="hidden w-[240px] shrink-0 flex-col gap-3 border-r border-linha px-2 py-3 lg:flex">
        <Esqueleto className="h-4 w-3/5" />
        <Esqueleto className="h-3" />
        <Esqueleto className="h-6" />
        <Esqueleto className="h-6" />
        <Esqueleto className="h-6" />
      </div>
      <div className="flex-1 px-2 py-3 md:px-4 md:py-6 lg:px-8">
        <Esqueleto className="h-2 w-1/5" />
        <Esqueleto className="mt-1 h-6 w-2/5" />
        <Esqueleto className="mt-4 h-[96px]" />
      </div>
      <span className="sr-only" role="status">
        Carregando o painel
      </span>
    </div>
  );
}
