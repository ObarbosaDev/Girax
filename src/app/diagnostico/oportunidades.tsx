"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/button";
import { Selo } from "@/components/ui/badge";
import {
  CabecalhoDaTabela,
  CelulaDaTabela,
  CorpoDaTabela,
  LinhaDaTabela,
  Tabela,
  TituloDeColuna,
} from "@/components/ui/table";
import { Dinheiro } from "@/components/girax/dinheiro";
import type { MotivoDaOportunidade, Oportunidade } from "@/modules/diagnostico/analisar";

const POR_PAGINA = 15;

const ROTULO_DO_MOTIVO: Record<MotivoDaOportunidade, string> = {
  recusado: "Recusado",
  expirado: "Venceu sem resposta",
  revisao_vencida: "Revisão vencida",
};

function Motivo({ oportunidade }: { oportunidade: Oportunidade }) {
  return (
    <Selo tom={oportunidade.estimativa ? "detectado" : "neutro"}>
      {ROTULO_DO_MOTIVO[oportunidade.motivo]}
      {oportunidade.estimativa ? " · estimativa" : ""}
    </Selo>
  );
}

function Valor({ oportunidade }: { oportunidade: Oportunidade }) {
  return (
    <>
      {oportunidade.estimativa ? (
        <span aria-label="estimativa" className="text-tinta-muda">
          ≈{" "}
        </span>
      ) : null}
      <Dinheiro centavos={oportunidade.valor} />
    </>
  );
}

const idade = (dias: number) => (dias === 1 ? "1 dia" : `${dias} dias`);

/** Lista de oportunidades: tabela no desktop, lista empilhada no celular. */
export function Oportunidades({ itens }: { itens: readonly Oportunidade[] }) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const visiveis = mostrarTodas ? itens : itens.slice(0, POR_PAGINA);
  const restantes = itens.length - visiveis.length;

  return (
    <div>
      {/* Desktop e tablet */}
      <Tabela className="hidden md:table">
        <caption className="sr-only">Oportunidades detectadas, da maior para a menor</caption>
        <CabecalhoDaTabela>
          <LinhaDaTabela>
            <TituloDeColuna>Veículo</TituloDeColuna>
            <TituloDeColuna>Cliente</TituloDeColuna>
            <TituloDeColuna>Motivo</TituloDeColuna>
            <TituloDeColuna numerica>Idade</TituloDeColuna>
            <TituloDeColuna numerica>Valor</TituloDeColuna>
          </LinhaDaTabela>
        </CabecalhoDaTabela>
        <CorpoDaTabela>
          {visiveis.map((o) => (
            <LinhaDaTabela key={`${o.tipo}-${o.placa}-${o.linha}`}>
              <CelulaDaTabela className="rotulo text-tinta">{o.placa}</CelulaDaTabela>
              <CelulaDaTabela className="max-w-[28ch]">
                <span className="block truncate" title={o.cliente}>
                  {o.cliente ?? <span className="text-tinta-fraca">Sem nome</span>}
                </span>
                {o.temContato ? null : (
                  <span className="rotulo block text-tinta-fraca">Sem telefone</span>
                )}
              </CelulaDaTabela>
              <CelulaDaTabela>
                <Motivo oportunidade={o} />
              </CelulaDaTabela>
              <CelulaDaTabela numerica className="text-tinta-muda">
                {idade(o.idadeEmDias)}
              </CelulaDaTabela>
              <CelulaDaTabela numerica>
                <Valor oportunidade={o} />
              </CelulaDaTabela>
            </LinhaDaTabela>
          ))}
        </CorpoDaTabela>
      </Tabela>

      {/* Celular */}
      <ul className="md:hidden">
        {visiveis.map((o) => (
          <li key={`${o.tipo}-${o.placa}-${o.linha}-m`} className="border-b border-linha py-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="rotulo text-tinta">{o.placa}</span>
              <span className="text-right">
                <Valor oportunidade={o} />
              </span>
            </div>
            <p className="truncate" title={o.cliente}>
              {o.cliente ?? <span className="text-tinta-fraca">Sem nome</span>}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              <Motivo oportunidade={o} />
              <span className="rotulo text-tinta-muda">{idade(o.idadeEmDias)}</span>
              {o.temContato ? null : <span className="rotulo text-tinta-fraca">Sem telefone</span>}
            </div>
          </li>
        ))}
      </ul>

      {restantes > 0 ? (
        <div className="mt-3">
          <Botao variante="secundario" onClick={() => setMostrarTodas(true)}>
            Mostrar as outras {restantes}
          </Botao>
        </div>
      ) : null}
    </div>
  );
}
