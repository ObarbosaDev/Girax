"use client";

import { useState } from "react";
import { Selo } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Placa } from "@/components/girax/placa";
import type { MotivoDaOportunidade, Oportunidade } from "@/modules/diagnostico/analisar";
import { iconeDoServico } from "@/modules/veiculos/icone-do-servico";

const POR_PAGINA = 12;

const MOTIVO: Record<MotivoDaOportunidade, { texto: string; icone: NomeDeIcone }> = {
  recusado: { texto: "Recusado", icone: "x" },
  expirado: { texto: "Venceu sem resposta", icone: "relogio" },
  revisao_vencida: { texto: "Revisão vencida", icone: "chave" },
};

function Motivo({ oportunidade }: { oportunidade: Oportunidade }) {
  const m = MOTIVO[oportunidade.motivo];
  return (
    <Selo tom={oportunidade.estimativa ? "detectado" : "neutro"}>
      <Icone nome={m.icone} />
      {m.texto}
      {oportunidade.estimativa ? ", estimativa" : ""}
    </Selo>
  );
}

function Valor({ oportunidade }: { oportunidade: Oportunidade }) {
  return (
    <>
      {oportunidade.estimativa ? (
        <span aria-label="estimativa" className="text-tinta-fraca">
          ≈{" "}
        </span>
      ) : null}
      <Dinheiro centavos={oportunidade.valor} />
    </>
  );
}

/** O ícone da peça do serviço (DESIGN.md, seção 6). Sem coluna de serviço no arquivo, mostra o carro. */
function Peca({ oportunidade }: { oportunidade: Oportunidade }) {
  return (
    <span
      className="grid size-6 shrink-0 place-items-center rounded-md border border-linha bg-superficie-2 text-acento-texto"
      title={oportunidade.servico}
    >
      <Icone nome={iconeDoServico(oportunidade.servico)} className="size-[26px]" />
    </span>
  );
}

const idade = (dias: number) => (dias === 1 ? "há 1 dia" : `há ${dias} dias`);

/** Lista de oportunidades: uma linha por veículo, com a placa desenhada pelo tipo e o ícone da peça. */
export function Oportunidades({ itens }: { itens: readonly Oportunidade[] }) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const visiveis = mostrarTodas ? itens : itens.slice(0, POR_PAGINA);
  const restantes = itens.length - visiveis.length;

  return (
    <div>
      <ul>
        {visiveis.map((o) => (
          <li
            key={`${o.tipo}-${o.placa}-${o.linha}`}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-linha px-1 py-2 first:border-t-0 md:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto]"
          >
            <Placa valor={o.placa} tamanho="sm" />
            <span className="hidden md:block">
              <Peca oportunidade={o} />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-tinta" title={o.cliente}>
                {o.cliente ?? <span className="font-normal text-tinta-fraca">Sem nome</span>}
              </p>
              <p className="flex items-center gap-1 text-rotulo text-tinta-fraca">
                <Icone nome={iconeDoServico(o.servico)} className="size-[14px] md:hidden" />
                <span className="truncate">{o.servico ?? "Serviço não informado"}</span>
                {o.temContato ? null : (
                  <span className="shrink-0 text-tinta-muda">· sem telefone</span>
                )}
              </p>
              <div className="mt-[6px] md:hidden">
                <Motivo oportunidade={o} />
              </div>
            </div>
            <div className="hidden md:block">
              <Motivo oportunidade={o} />
            </div>
            <div className="text-right">
              <p className="text-[17px] leading-6 font-semibold">
                <Valor oportunidade={o} />
              </p>
              <p className="text-rotulo text-tinta-fraca">{idade(o.idadeEmDias)}</p>
            </div>
          </li>
        ))}
      </ul>

      {restantes > 0 ? (
        <div className="mt-2">
          <Botao variante="secundario" onClick={() => setMostrarTodas(true)}>
            Mostrar as outras {restantes}
          </Botao>
        </div>
      ) : null}
    </div>
  );
}
