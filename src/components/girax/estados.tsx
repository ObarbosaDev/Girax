import type { ReactNode } from "react";
import { Botao } from "@/components/ui/button";

/** Estado vazio: diz por que está vazio e qual é a próxima ação (DESIGN.md, seção 9). */
export function EstadoVazio({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <section className="max-w-[56ch]">
      <h2 className="rotulo text-tinta">{titulo}</h2>
      <p className="mt-2 text-tinta-muda">{descricao}</p>
      {acao ? <div className="mt-3 flex flex-wrap gap-2">{acao}</div> : null}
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
    <section role="alert" className="max-w-[56ch] border-l-2 border-ruim pl-3">
      <h2 className="rotulo text-ruim">{titulo}</h2>
      <p className="mt-2 text-tinta-muda">{descricao}</p>
      {aoTentarDeNovo ? (
        <div className="mt-3">
          <Botao variante="secundario" onClick={aoTentarDeNovo}>
            {rotuloDoBotao}
          </Botao>
        </div>
      ) : null}
    </section>
  );
}
