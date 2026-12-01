import type { ReactNode } from "react";
import { AlternarTema } from "@/components/girax/alternar-tema";
import { Marca, MarcaComNome } from "@/components/girax/marca";
import Link from "next/link";
import { Botao, BotaoLink } from "@/components/ui/button";
import { Icone } from "@/components/ui/icone";
import { Esqueleto } from "@/components/ui/skeleton";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import type { Papel } from "@/modules/acesso/permissoes";
import { sair } from "./acoes";
import { Navegacao, type ItemDeNavegacao } from "./navegacao";
import { BuscaGlobal } from "./barra-superior";
import { MenuDaConta } from "./menu-da-conta";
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

  const podeRegistrar = podeExecutar(unidade.papel, "registrar_veiculo_diagnostico");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {/* Computador: barra de navegação no topo. Marca e links juntos à esquerda; busca, unidade, ação e conta à direita. */}
      <header
        data-tema="escuro"
        className="sticky top-0 z-20 hidden h-[68px] items-stretch justify-between gap-3 bg-superficie px-5 text-tinta lg:flex xl:px-7"
      >
        <div className="flex items-stretch gap-5 xl:gap-8">
          <Link href="/app" className="flex items-center" aria-label="Girax, ir para o painel">
            <MarcaComNome />
          </Link>
          <Navegacao itens={ITENS} variante="superior" />
        </div>
        <div className="flex items-center gap-2">
          <BuscaGlobal />
          {unidades.length > 1 ? (
            <div className="w-[170px]">
              <SeletorDeUnidade unidades={unidades} ativa={unidade.unidadeId} />
            </div>
          ) : (
            <p className="hidden h-5 items-center gap-1 text-tinta-muda 2xl:flex" title={unidade.nome}>
              <Icone nome="cofre" className="size-[18px] text-acento-texto" />
              <span className="max-w-[140px] truncate">{unidade.nome}</span>
            </p>
          )}
          {podeRegistrar ? (
            <BotaoLink href="/app/veiculos/novo" variante="secundario" tamanho="pequeno">
              Registrar veículo
            </BotaoLink>
          ) : null}
          <MenuDaConta iniciais={iniciais(usuario.nome)} nome={usuario.nome} papel={ROTULO_DO_PAPEL[unidade.papel]}>
            <AlternarTema />
            {botaoSair}
          </MenuDaConta>
        </div>
      </header>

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

      <div className="min-w-0 flex-1 pb-10 lg:pb-0">{children}</div>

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
