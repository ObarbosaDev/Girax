"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { Icone } from "@/components/ui/icone";
import { Selecao } from "@/components/ui/select";
import { CARROCERIAS, MODELOS, ROTULO_DA_CARROCERIA, zonasPresentes, type Carroceria } from "@/modules/veiculos/carrocerias";
import { ZONAS, zonasDoServico } from "@/modules/veiculos/zonas";

const Cena = dynamic(() => import("./cena-3d").then((m) => m.Cena3D), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-rotulo text-tinta-fraca">Montando o desenho em 3D</div>,
});

const assinarMovimento = (aoMudar: () => void) => {
  const q = window.matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", aoMudar);
  return () => q.removeEventListener("change", aoMudar);
};
const semMovimentoReduzido = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** O navegador consegue desenhar em 3D? Sem WebGL, a tela mostra só a lista das peças. */
function temWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * "Onde está o problema": o veículo em projeção técnica, girável com o dedo ou o mouse, com um marcador dourado em
 * cada peça do serviço. O tipo do veículo troca o desenho inteiro, e as peças marcadas seguem o desenho. A lista
 * escrita embaixo diz o mesmo que o 3D, para quem não enxerga a cena.
 */
export function ProjecaoDoVeiculo({
  servico: servicoRecebido,
  inicial = "hatch",
  catalogo,
}: {
  servico?: string;
  inicial?: Carroceria;
  /** Com o catálogo, aparece o seletor "Marcar serviço" e o desenho marca a peça escolhida. */
  catalogo?: readonly string[];
}) {
  const [carroceria, setCarroceria] = useState<Carroceria>(inicial);
  const [escolhido, setEscolhido] = useState<string>("");
  const servico = catalogo ? escolhido || undefined : servicoRecebido;
  const idServico = useId();
  const idSeletor = useId();
  const movimento = useSyncExternalStore(assinarMovimento, semMovimentoReduzido, () => false);
  const webgl = useSyncExternalStore(
    () => () => {},
    temWebGL,
    () => true,
  );
  const zonas = useMemo(() => zonasDoServico(servico, zonasPresentes(carroceria)), [servico, carroceria]);

  return (
    <section data-tema="escuro" className="painel bg-superficie p-2 text-tinta [--chanfro:22px]" aria-label="Onde está o problema">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1 font-display text-[22px] leading-[24px] font-extrabold tracking-[0.04em]">
          <Icone nome="carro-lado" className="size-[22px] text-acento-texto" />
          ONDE ESTÁ O PROBLEMA
        </p>
        <div className="w-[170px]">
          <label htmlFor={idSeletor} className="sr-only">
            Tipo do veículo
          </label>
          <Selecao id={idSeletor} value={carroceria} onChange={(e) => setCarroceria(e.target.value as Carroceria)} className="h-5 text-rotulo">
            {CARROCERIAS.map((c) => (
              <option key={c} value={c}>
                {ROTULO_DA_CARROCERIA[c]}
              </option>
            ))}
          </Selecao>
        </div>
      </div>

      {catalogo ? (
        <div className="mt-1">
          <label htmlFor={idServico} className="mb-[2px] block text-rotulo font-semibold text-tinta-muda">
            Marcar serviço
          </label>
          <Selecao id={idServico} value={escolhido} onChange={(e) => setEscolhido(e.target.value)} className="h-5 text-rotulo">
            <option value="">Nenhum</option>
            {catalogo.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Selecao>
        </div>
      ) : null}

      <div className="relative mt-1 aspect-[4/3] w-full bg-[#0b0c0f] sm:aspect-[16/10]">
        {webgl ? (
          <Cena carroceria={carroceria} zonas={zonas} movimento={movimento} />
        ) : (
          <p className="grid h-full place-items-center px-2 text-center text-tinta-muda">Este navegador não desenha em 3D. A lista de peças abaixo continua valendo.</p>
        )}
        <span className="pointer-events-none absolute right-1 bottom-1 bg-superficie-3 px-1 text-[12px] leading-[20px] font-semibold text-tinta-fraca">
          Arraste para girar
        </span>
      </div>

      <div className="mt-1">
        {zonas.length > 0 ? (
          <ul className="flex flex-wrap gap-1" aria-label="Peças marcadas">
            {zonas.map((z, i) => (
              <li key={z} className="tecla inline-flex h-[28px] items-center gap-[6px] bg-acento px-[10px] text-rotulo font-semibold text-sobre-acento [--chanfro:7px]">
                <span className="numeral font-extrabold">{i + 1}</span>
                {ZONAS[z].rotulo}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-rotulo text-tinta-fraca">
            {servico ? `“${servico}” não aponta uma peça deste veículo.` : "Escolha um serviço para ver a peça no desenho."}
          </p>
        )}
        <p className="mt-1 text-rotulo font-normal text-tinta-fraca">
          Desenho genérico de {ROTULO_DA_CARROCERIA[carroceria].toLowerCase()}, de {MODELOS[carroceria].comprimento.toLocaleString("pt-BR")} m. Não é o modelo exato do veículo.
        </p>
      </div>
    </section>
  );
}
