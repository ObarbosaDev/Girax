"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface ItemDeNavegacao {
  href: string;
  rotulo: string;
}

/** O Painel só fica ativo na própria rota; os demais, também nas rotas filhas. */
function estaAtivo(caminho: string, href: string): boolean {
  return href === "/app" ? caminho === href : caminho === href || caminho.startsWith(`${href}/`);
}

/**
 * Navegação principal. No computador é uma lista vertical no menu lateral; no celular é a barra
 * fixa de baixo, com alvos de 48 px, ao alcance do polegar.
 */
export function Navegacao({ itens, variante }: { itens: readonly ItemDeNavegacao[]; variante: "lateral" | "inferior" }) {
  const caminho = usePathname();

  return (
    <nav aria-label="Principal" className={variante === "inferior" ? "grid grid-flow-col auto-cols-fr" : "flex flex-col"}>
      {itens.map((item) => {
        const ativo = estaAtivo(caminho, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={cn(
              "rotulo flex h-6 items-center transition-colors",
              variante === "lateral" && "border-l-2 px-2",
              variante === "lateral" && (ativo ? "border-acento text-tinta" : "border-transparent text-tinta-muda hover:text-tinta"),
              variante === "inferior" && "h-8 justify-center border-t-2",
              variante === "inferior" && (ativo ? "border-acento text-tinta" : "border-transparent text-tinta-muda"),
            )}
          >
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
