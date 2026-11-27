"use client";

import { Selecao } from "@/components/ui/select";
import { trocarUnidade } from "./acoes";

/** Escolha da unidade, para quem pertence a mais de uma. Troca ao selecionar, sem botão extra. */
export function SeletorDeUnidade({
  unidades,
  ativa,
}: {
  unidades: readonly { unidadeId: string; nome: string }[];
  ativa: string;
}) {
  return (
    <form action={trocarUnidade}>
      <label htmlFor="seletor-de-unidade" className="sr-only">
        Unidade
      </label>
      <Selecao
        id="seletor-de-unidade"
        name="unidade"
        defaultValue={ativa}
        onChange={(evento) => evento.currentTarget.form?.requestSubmit()}
      >
        {unidades.map((u) => (
          <option key={u.unidadeId} value={u.unidadeId}>
            {u.nome}
          </option>
        ))}
      </Selecao>
    </form>
  );
}
