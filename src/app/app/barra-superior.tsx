"use client";

import { useEffect, useRef } from "react";
import { Icone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";

/**
 * Busca global da barra superior. Leva à lista de veículos, que procura por placa e por cliente.
 * Ctrl+K (ou Cmd+K) põe o foco nela de qualquer tela.
 */
export function BuscaGlobal() {
  const campo = useRef<HTMLInputElement>(null);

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
    <form action="/app/veiculos" method="get" role="search" className="relative w-[190px] 2xl:w-[300px]">
      <label htmlFor="busca-global" className="sr-only">
        Buscar veículo por placa ou cliente
      </label>
      <Icone nome="busca" className="pointer-events-none absolute top-1/2 left-2 size-[18px] -translate-y-1/2 text-tinta-fraca" />
      <Entrada
        id="busca-global"
        ref={campo}
        name="q"
        type="search"
        placeholder="Buscar placa"
        autoComplete="off"
        className="h-5 pl-5 text-rotulo 2xl:pr-[64px]"
      />
      <kbd className="pointer-events-none hidden 2xl:block absolute top-1/2 right-1 -translate-y-1/2 bg-superficie-3 px-1 text-[12px] leading-[20px] font-semibold text-tinta-fraca">
        Ctrl K
      </kbd>
    </form>
  );
}
