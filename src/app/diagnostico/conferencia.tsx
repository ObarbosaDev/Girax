"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/button";
import type { LinhaRejeitada, MotivoDeRejeicao } from "@/modules/diagnostico/importar";

const ROTULO_DO_MOTIVO: Record<MotivoDeRejeicao, string> = {
  data_invalida: "Data inválida",
  placa_invalida: "Placa inválida",
  valor_invalido: "Valor inválido",
  status_desconhecido: "Status desconhecido",
};

const POR_PAGINA = 8;

/**
 * RN-80: mostra o que foi lido, o que foi rejeitado e por quê. Nada é alterado em silêncio.
 */
export function Conferencia({
  totalDeLinhas,
  aceitas,
  rejeitadas,
  duplicadas,
}: {
  totalDeLinhas: number;
  aceitas: number;
  rejeitadas: readonly LinhaRejeitada[];
  duplicadas: number;
}) {
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const visiveis = mostrarTodas ? rejeitadas : rejeitadas.slice(0, POR_PAGINA);

  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 md:max-w-[56ch]">
        <div>
          <dt className="rotulo text-tinta-muda">Linhas lidas</dt>
          <dd className="numeral">{totalDeLinhas.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt className="rotulo text-tinta-muda">Aceitas</dt>
          <dd className="numeral">{aceitas.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt className="rotulo text-tinta-muda">Rejeitadas</dt>
          <dd className="numeral">{rejeitadas.length.toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt className="rotulo text-tinta-muda">Duplicadas, fora da conta</dt>
          <dd className="numeral">{duplicadas.toLocaleString("pt-BR")}</dd>
        </div>
      </dl>

      {rejeitadas.length > 0 ? (
        <div className="mt-3">
          <p className="max-w-[56ch] text-tinta-muda">
            Estas linhas não entraram na conta. Corrija no arquivo e analise de novo, se elas importarem.
          </p>
          <ul className="mt-2">
            {visiveis.map((linha) => (
              <li key={linha.linha} className="border-b border-linha py-1">
                <span className="rotulo mr-2 text-tinta">Linha {linha.linha}</span>
                <span className="rotulo text-ruim">
                  {linha.motivos.map((m) => ROTULO_DO_MOTIVO[m]).join(" · ")}
                </span>
                <p className="truncate text-tinta-fraca" title={linha.original.join(" ; ")}>
                  {linha.original.join(" ; ")}
                </p>
              </li>
            ))}
          </ul>
          {rejeitadas.length > visiveis.length ? (
            <div className="mt-2">
              <Botao variante="texto" onClick={() => setMostrarTodas(true)}>
                Ver as outras {rejeitadas.length - visiveis.length}
              </Botao>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
