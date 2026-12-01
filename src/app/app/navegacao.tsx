"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { cn } from "@/lib/utils";

export interface ItemDeNavegacao {
  href: string;
  rotulo: string;
  icone: NomeDeIcone;
}

/** O Painel só fica ativo na própria rota; os demais, também nas rotas filhas. */
function estaAtivo(caminho: string, href: string): boolean {
  return href === "/app" ? caminho === href : caminho === href || caminho.startsWith(`${href}/`);
}

/**
 * Navegação principal, sempre com ícone. No computador é a lista vertical do menu lateral, com barra
 * dourada no item ativo; no celular é a barra fixa de baixo, com alvos de 48 px ao alcance do polegar.
 */
export function Navegacao({ itens, variante }: { itens: readonly ItemDeNavegacao[]; variante: "lateral" | "inferior" | "superior" }) {
  const caminho = usePathname();

  return (
    <nav aria-label="Principal" className={variante === "inferior" ? "grid grid-flow-col auto-cols-fr" : variante === "superior" ? "flex h-full items-stretch gap-1" : "flex flex-col gap-[2px]"}>
      {itens.map((item) => {
        const ativo = estaAtivo(caminho, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={cn(
              "relative flex items-center font-medium transition-colors",
              variante === "lateral" &&
                "h-[46px] gap-[12px] rounded-sm px-[14px] hover:bg-superficie-2 hover:text-tinta",
              variante === "lateral" &&
                (ativo
                  ? "bg-superficie-3 font-semibold text-tinta before:absolute before:top-[10px] before:bottom-[10px] before:left-0 before:w-[3px] before:rounded-full before:fundo-ouro"
                  : "text-tinta-fraca"),
              variante === "superior" &&
                "gap-[8px] border-b-[3px] px-[12px] text-corpo hover:text-tinta",
              variante === "superior" && (ativo ? "border-acento font-semibold text-tinta" : "border-transparent text-tinta-muda"),
              variante === "inferior" && "h-8 flex-col justify-center gap-[2px] text-[12px]",
              variante === "inferior" && (ativo ? "text-tinta" : "text-tinta-fraca"),
            )}
          >
            <Icone nome={item.icone} className={cn(ativo && "text-acento-texto")} />
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
