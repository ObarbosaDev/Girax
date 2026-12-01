"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";

/** Caminho de cada tela, do grupo ao nome. Uma rota nova entra aqui. */
const CAMINHOS: Record<string, readonly string[]> = {
  "/app": ["Painel"],
  "/app/oportunidades": ["Operação", "Oportunidades"],
  "/app/veiculos": ["Operação", "Veículos"],
  "/app/veiculos/novo": ["Operação", "Veículos", "Registrar"],
};

/**
 * Barra superior do app, no computador: o caminho da tela, a busca global e o tema. A busca leva à lista de
 * veículos, que procura por placa e por cliente. Ctrl+K (ou Cmd+K) põe o foco nela de qualquer tela.
 */
export function BarraSuperior() {
  const caminho = usePathname();
  const campo = useRef<HTMLInputElement>(null);
  const trilha = CAMINHOS[caminho] ?? ["Painel"];

  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
        evento.preventDefault();
        campo.current?.focus();
        campo.current?.select();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  return (
    <div className="hidden h-7 items-center justify-between gap-3 border-b border-linha bg-superficie px-4 lg:flex lg:px-5">
      <nav aria-label="Caminho" className="flex items-center gap-1 text-rotulo text-tinta-fraca">
        {trilha.map((parte, i) => (
          <span key={parte} className="flex items-center gap-1">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            <span className={i === trilha.length - 1 ? "font-semibold text-tinta" : ""}>{parte}</span>
          </span>
        ))}
      </nav>

      <div className="flex items-center">
        <form action="/app/veiculos" method="get" role="search" className="relative w-[340px]">
          <label htmlFor="busca-global" className="sr-only">
            Buscar veículo por placa ou cliente
          </label>
          <Icone nome="busca" className="pointer-events-none absolute top-1/2 left-2 size-[18px] -translate-y-1/2 text-tinta-fraca" />
          <Entrada
            id="busca-global"
            ref={campo}
            name="q"
            type="search"
            placeholder="Buscar placa ou cliente"
            autoComplete="off"
            className="h-5 pr-[64px] pl-5 text-rotulo"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 bg-superficie-3 px-1 text-[12px] leading-[20px] font-semibold text-tinta-fraca">
            Ctrl K
          </kbd>
        </form>
      </div>
    </div>
  );
}
