"use client";

import { useSyncExternalStore } from "react";
import { Botao } from "@/components/ui/button";

type Tema = "escuro" | "claro";

function lerTema(): Tema {
  return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
}

function assinar(aoMudar: () => void): () => void {
  const observador = new MutationObserver(aoMudar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  return () => observador.disconnect();
}

/** Troca entre o tema claro (padrão) e o escuro, e guarda a escolha neste navegador. Só texto, sem ícone. */
export function AlternarTema({ className }: { className?: string }) {
  const tema = useSyncExternalStore<Tema>(assinar, lerTema, () => "claro");
  const proximo: Tema = tema === "escuro" ? "claro" : "escuro";

  function trocar() {
    document.documentElement.dataset.tema = proximo;
    try {
      localStorage.setItem("girax-tema", proximo);
    } catch {
      // sem armazenamento: a troca vale só nesta visita
    }
  }

  return (
    <Botao variante="texto" tamanho="pequeno" onClick={trocar} className={className} aria-label={`Usar o tema ${proximo}`}>
      Tema {proximo}
    </Botao>
  );
}
