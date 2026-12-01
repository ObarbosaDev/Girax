import type { ReactNode } from "react";
import { AlternarTema } from "@/components/girax/alternar-tema";
import { Marca, MarcaComNome } from "@/components/girax/marca";
import { Botao } from "@/components/ui/button";
import { Icone } from "@/components/ui/icone";
import { Esqueleto } from "@/components/ui/skeleton";
import { exigirContexto } from "@/lib/sessao";
import type { Papel } from "@/modules/acesso/permissoes";
import { sair } from "./acoes";
import { Navegacao, type ItemDeNavegacao } from "./navegacao";
import { BarraSuperior } from "./barra-superior";
import { SeletorDeUnidade } from "./seletor-de-unidade";

const ITENS: readonly ItemDeNavegacao[] = [
  { href: "/app", rotulo: "Painel", icone: "painel" },
  { href: "/app/oportunidades", rotulo: "Oportunidades", icone: "moedas" },
  { href: "/app/veiculos", rotulo: "Veículos", icone: "carro" },
  { href: "/diagnostico", rotulo: "Diagnóstico", icone: "arquivo" },
];

const ROTULO_DO_PAPEL: Record<Papel, string> = {
  dono: "Dono",
  gerente: "Gerente",
  consultor: "Consultor",
  mecanico: "Mecânico",
};

const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/**
 * Casca do app: menu lateral escuro no computador, barra superior e inferior no celular.
 * O menu é sempre escuro, em qualquer tema (DESIGN.md, seção 2). Lê a sessão, então fica atrás
 * de um <Suspense> no layout (ADR 0005).
 */
export async function CascaDoApp({ children }: { children: ReactNode }) {
  const { usuario, unidades, unidade } = await exigirContexto();

  const botaoSair = (
    <form action={sair}>
      <Botao type="submit" variante="texto" tamanho="pequeno" aria-label="Sair">
        Sair
      </Botao>
    </form>
  );

  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      {/* Computador: menu lateral */}
      <aside
        data-tema="escuro"
        className="sticky top-0 hidden h-screen w-[276px] shrink-0 flex-col justify-between border-r border-linha bg-superficie px-2 py-3 text-tinta lg:flex"
      >
        <div className="flex flex-col gap-3">
          <div className="px-1">
            <MarcaComNome />
          </div>
          <div>
            <p className="mb-1 px-1 text-rotulo font-medium text-tinta-fraca">Unidade</p>
            {unidades.length > 1 ? (
              <SeletorDeUnidade unidades={unidades} ativa={unidade.unidadeId} />
            ) : (
              <p className="vidro flex h-6 items-center gap-1 rounded-sm px-2 font-semibold" title={unidade.nome}>
                <Icone nome="cofre" className="text-acento-texto" />
                <span className="truncate">{unidade.nome}</span>
              </p>
            )}
          </div>
          <Navegacao itens={ITENS} variante="lateral" />
        </div>

        <div className="flex items-center gap-1 border-t border-linha pt-2">
          <span className="fundo-ouro tecla grid size-5 shrink-0 place-items-center font-bold text-sobre-acento [--chanfro:8px]">
            {iniciais(usuario.nome)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-corpo font-semibold" title={usuario.nome}>
              {usuario.nome}
            </p>
            <p className="text-rotulo text-tinta-fraca">{ROTULO_DO_PAPEL[unidade.papel]}</p>
          </div>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <AlternarTema />
          {botaoSair}
        </div>
      </aside>

      {/* Celular: barra superior */}
      <header className="flex h-7 items-center justify-between gap-2 border-b border-linha bg-superficie px-2 md:px-4 lg:hidden">
        <span className="flex min-w-0 items-center gap-1">
          <Marca tamanho={26} />
          <span className="truncate font-semibold text-tinta" title={unidade.nome}>
            {unidade.nome}
          </span>
        </span>
        <span className="flex items-center">
          <AlternarTema />
          {botaoSair}
        </span>
      </header>

      <div className="min-w-0 flex-1 pb-10 lg:pb-0">
        <BarraSuperior />
        {children}
      </div>

      {/* Celular: barra inferior de vidro, ao alcance do polegar */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-superficie lg:hidden">
        <Navegacao itens={ITENS} variante="inferior" />
      </div>
    </div>
  );
}

/** Esqueleto da casca enquanto a sessão é lida. Tem a forma da casca, para nada pular. */
export function CascaCarregando() {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row" aria-busy="true">
      <div className="hidden w-[276px] shrink-0 flex-col gap-3 border-r border-linha px-2 py-3 lg:flex">
        <Esqueleto className="h-4 w-3/5" />
        <Esqueleto className="h-6" />
        <Esqueleto className="h-6" />
        <Esqueleto className="h-6" />
        <Esqueleto className="h-6" />
      </div>
      <div className="flex-1 px-2 py-3 md:px-4 md:py-4 lg:px-5">
        <Esqueleto className="h-2 w-1/5" />
        <Esqueleto className="mt-1 h-4 w-2/5" />
        <Esqueleto className="mt-3 h-[220px] rounded-xl" />
      </div>
      <span className="sr-only" role="status">
        Carregando o painel
      </span>
    </div>
  );
}
