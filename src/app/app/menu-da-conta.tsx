"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";

/**
 * Menu da conta, no canto direito da barra: as iniciais abrem uma lista com quem está logado, o tema e o sair.
 * Fecha com Esc, ao clicar fora e ao perder o foco. O conteúdo vem pronto do servidor.
 */
export function MenuDaConta({ iniciais, nome, papel, children }: { iniciais: string; nome: string; papel: string; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={`Conta de ${nome}`}
        className="fundo-ouro tecla grid size-6 place-items-center font-bold text-sobre-acento [--chanfro:10px]"
      >
        {iniciais}
      </button>
      {aberto ? (
        <div role="menu" className="painel absolute top-[calc(100%+8px)] right-0 z-30 w-[260px] bg-superficie-2 p-2 [--chanfro:16px]">
          <div className="flex items-center gap-1 border-b border-linha pb-2">
            <Icone nome="usuario" className="text-acento-texto" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-tinta" title={nome}>
                {nome}
              </p>
              <p className="text-rotulo text-tinta-fraca">{papel}</p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">{children}</div>
        </div>
      ) : null}
    </div>
  );
}
