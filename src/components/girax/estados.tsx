import type { ReactNode } from "react";
import { Aviso } from "@/components/ui/alert";
import { Botao } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";

/** Estado vazio: ícone, o motivo de estar vazio e a próxima ação (DESIGN.md, seção 10). */
export function EstadoVazio({
  titulo,
  descricao,
  acao,
  icone = "carro-lado",
}: {
  titulo: string;
  descricao: ReactNode;
  acao?: ReactNode;
  icone?: NomeDeIcone;
}) {
  return (
    <section className="flex max-w-[56ch] flex-col items-start gap-2">
      <span className="vidro grid size-8 place-items-center rounded-md border border-linha bg-superficie-2 text-acento-texto">
        <Icone nome={icone} className="size-[28px]" />
      </span>
      <h2 className="text-[18px] leading-6 font-semibold text-tinta">{titulo}</h2>
      <p className="text-tinta-muda">{descricao}</p>
      {acao ? <div className="mt-1 flex flex-wrap gap-2">{acao}</div> : null}
    </section>
  );
}

/** Estado de erro: o que aconteceu, o que fazer e um botão para tentar de novo. */
export function EstadoErro({
  titulo,
  descricao,
  aoTentarDeNovo,
  rotuloDoBotao = "Tentar de novo",
}: {
  titulo: string;
  descricao: ReactNode;
  aoTentarDeNovo?: () => void;
  rotuloDoBotao?: string;
}) {
  return (
    <div className="flex max-w-[56ch] flex-col gap-2">
      <Aviso tom="erro" titulo={titulo}>
        {descricao}
      </Aviso>
      {aoTentarDeNovo ? (
        <div>
          <Botao variante="secundario" onClick={aoTentarDeNovo}>
            {rotuloDoBotao}
          </Botao>
        </div>
      ) : null}
    </div>
  );
}
