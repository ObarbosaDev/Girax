"use client";

import type { ReactNode } from "react";
import { Selo } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { Dinheiro } from "@/components/girax/dinheiro";
import { EstadoVazio } from "@/components/girax/estados";
import { Hodometro, Mostrador } from "@/components/girax/hodometro";
import type { Relatorio as DadosDoRelatorio } from "@/modules/diagnostico/analisar";
import type { LinhaRejeitada } from "@/modules/diagnostico/importar";
import { Conferencia } from "./conferencia";
import { Oportunidades } from "./oportunidades";

const data = (d: Date) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(d);
const plural = (n: number, singular: string, pluralForma: string) => (n === 1 ? singular : pluralForma);

/** Um dado do resumo: ícone, valor e uma legenda que diz o que é. */
function Fato({ icone, legenda, children }: { icone: NomeDeIcone; legenda: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1">
      <span className="vidro grid size-[36px] shrink-0 place-items-center rounded-sm text-acento-texto">
        <Icone nome={icone} />
      </span>
      <div>
        <b className="numeral block text-[17px] leading-5 font-semibold text-tinta">{children}</b>
        <span className="text-rotulo text-tinta-fraca">{legenda}</span>
      </div>
    </div>
  );
}

/** Linha de uma lista de valores: ícone e rótulo à esquerda, número à direita. */
function Item({
  icone,
  rotulo,
  detalhe,
  children,
}: {
  icone: NomeDeIcone;
  rotulo: string;
  detalhe?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-linha py-2 first:border-t-0">
      <div className="flex min-w-0 items-center gap-1">
        <Icone nome={icone} className="text-tinta-fraca" />
        <div className="min-w-0">
          <p className="text-tinta">{rotulo}</p>
          {detalhe ? <p className="text-rotulo text-tinta-fraca">{detalhe}</p> : null}
        </div>
      </div>
      <p className="numeral shrink-0 text-right font-semibold">{children}</p>
    </div>
  );
}

export function Relatorio({
  relatorio,
  leitura,
  nomeDoArquivo,
  exemplo,
  aoAnalisarOutro,
}: {
  relatorio: DadosDoRelatorio;
  leitura: { totalDeLinhas: number; aceitas: number; rejeitadas: readonly LinhaRejeitada[]; duplicadas: number };
  nomeDoArquivo: string;
  exemplo: boolean;
  aoAnalisarOutro: () => void;
}) {
  const r = relatorio;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center gap-2">
        <h1 className="text-[24px] leading-8 font-semibold">Diagnóstico{exemplo ? "" : `: ${nomeDoArquivo}`}</h1>
        {exemplo ? (
          <Selo tom="detectado">
            <Icone nome="escudo" />
            Dados de exemplo, fictícios
          </Selo>
        ) : null}
        {r.periodo ? (
          <p className="text-rotulo text-tinta-fraca">
            {data(r.periodo.inicio)} a {data(r.periodo.fim)}
          </p>
        ) : null}
      </header>

      {r.oportunidades.length === 0 ? (
        <EstadoVazio
          icone="moedas"
          titulo="Nenhum dinheiro detectado neste arquivo"
          descricao={
            <>
              Nas {r.linhasAnalisadas.toLocaleString("pt-BR")} linhas analisadas, não há orçamento perdido nem
              veículo com revisão vencida. Confira se o arquivo cobre um período longo o bastante, de pelo menos
              seis meses.
            </>
          }
        />
      ) : (
        <>
          {/* O momento memorável: o dinheiro gira */}
          <section
            data-tema="escuro"
            aria-label="Dinheiro detectado"
            className="instrumentos grid items-center gap-4 px-3 pt-4 pb-5 md:px-5 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-5"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1 text-tinta-muda">
                <Icone nome="cofre" className="text-acento-texto" />
                Dinheiro detectado
                <span className="vidro inline-flex items-center gap-[6px] rounded-full px-1 text-rotulo text-tinta">
                  <Icone nome="moedas" className="size-[14px]" />
                  {r.oportunidades.length} {plural(r.oportunidades.length, "oportunidade", "oportunidades")}
                </span>
              </p>
              <Hodometro valor={r.detectadoTotal} className="my-2" />
              <div className="flex flex-wrap gap-3">
                <Fato icone="whatsapp" legenda="com telefone, dá para chamar hoje">
                  <Dinheiro centavos={r.comContato} />
                </Fato>
                <Fato icone="recibo" legenda="sem telefone, falta cadastro">
                  <Dinheiro centavos={r.semContato} />
                </Fato>
                <Fato icone="chave" legenda="retornos vencidos, estimativa">
                  <Dinheiro centavos={r.retornosVencidos.valor} />
                </Fato>
              </div>
              <p className="mt-3 flex max-w-[56ch] gap-1 text-rotulo font-normal text-tinta-fraca">
                <Icone nome="escudo" className="mt-[2px] size-[16px] text-tinta-muda" />É dinheiro detectado, não receita
                garantida. Só entra no caixa o que o cliente aprova e paga.
              </p>
            </div>
            <Mostrador pontosBase={r.taxaDeAprovacao} rotulo="Taxa de aprovação" />
          </section>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
            <section className="rounded-lg border border-linha bg-superficie p-3 md:p-4" aria-labelledby="t-op">
              <h2 id="t-op" className="flex items-center gap-1 text-[18px] leading-6 font-semibold">
                <Icone nome="whatsapp" className="text-acento-texto" />
                Oportunidades
              </h2>
              <p className="mb-2 text-tinta-fraca">Do maior valor para o menor.</p>
              <Oportunidades itens={r.oportunidades} />
            </section>

            <div className="flex flex-col gap-4">
              <section className="rounded-lg border border-linha bg-superficie p-3 md:p-4" aria-labelledby="t-de-onde">
                <h2 id="t-de-onde" className="flex items-center gap-1 text-[18px] leading-6 font-semibold">
                  <Icone nome="alta" className="text-acento-texto" />
                  De onde vem
                </h2>
                <div className="mt-1">
                  <Item
                    icone="x"
                    rotulo="Orçamentos perdidos"
                    detalhe={`${r.orcamentosPerdidos.quantidade} ${plural(r.orcamentosPerdidos.quantidade, "orçamento", "orçamentos")}`}
                  >
                    <Dinheiro centavos={r.orcamentosPerdidos.valor} />
                  </Item>
                  <Item
                    icone="relogio"
                    rotulo="Retornos vencidos"
                    detalhe={`${r.retornosVencidos.quantidade} ${plural(r.retornosVencidos.quantidade, "veículo", "veículos")}, estimativa`}
                  >
                    <Dinheiro centavos={r.retornosVencidos.valor} />
                  </Item>
                </div>
              </section>

              <section className="rounded-lg border border-linha bg-superficie p-3 md:p-4" aria-labelledby="t-periodo">
                <h2 id="t-periodo" className="flex items-center gap-1 text-[18px] leading-6 font-semibold">
                  <Icone nome="recibo" className="text-acento-texto" />
                  No período
                </h2>
                <div className="mt-1">
                  <Item
                    icone="check"
                    rotulo="Aprovado"
                    detalhe={`${r.aprovados.quantidade} ${plural(r.aprovados.quantidade, "serviço", "serviços")}`}
                  >
                    <Dinheiro centavos={r.aprovados.valor} />
                  </Item>
                  <Item
                    icone="relogio"
                    rotulo="Em aberto"
                    detalhe={`${r.emAberto.quantidade} ${plural(r.emAberto.quantidade, "orçamento", "orçamentos")} dentro da validade`}
                  >
                    <Dinheiro centavos={r.emAberto.valor} />
                  </Item>
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      <section className="rounded-lg border border-linha bg-superficie p-3 md:p-4" aria-labelledby="t-conf">
        <h2 id="t-conf" className="flex items-center gap-1 text-[18px] leading-6 font-semibold">
          <Icone nome="arquivo" className="text-acento-texto" />
          Conferência da leitura
        </h2>
        <div className="mt-2">
          <Conferencia
            totalDeLinhas={leitura.totalDeLinhas}
            aceitas={leitura.aceitas}
            rejeitadas={leitura.rejeitadas}
            duplicadas={leitura.duplicadas}
          />
        </div>
      </section>

      <footer className="flex flex-wrap items-center gap-2 print:hidden">
        <Botao variante="secundario" onClick={aoAnalisarOutro}>
          <Icone nome="arquivo" />
          Analisar outro arquivo
        </Botao>
        <Botao variante="texto" onClick={() => window.print()}>
          Imprimir ou salvar em PDF
        </Botao>
        <p className="flex max-w-[56ch] items-center gap-1 text-rotulo font-normal text-tinta-fraca">
          <Icone nome="escudo" className="size-[16px]" />
          Tudo foi calculado neste computador. O arquivo não foi enviado nem gravado.
        </p>
      </footer>
    </div>
  );
}
