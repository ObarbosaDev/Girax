"use client";

import { Botao } from "@/components/ui/button";
import { Selo } from "@/components/ui/badge";
import { Dinheiro } from "@/components/girax/dinheiro";
import { EstadoVazio } from "@/components/girax/estados";
import { Metrica } from "@/components/girax/metrica";
import { formatar, formatarPontosBase } from "@/lib/dinheiro";
import type { Relatorio as DadosDoRelatorio } from "@/modules/diagnostico/analisar";
import type { LinhaRejeitada } from "@/modules/diagnostico/importar";
import { Conferencia } from "./conferencia";
import { Oportunidades } from "./oportunidades";

const data = (d: Date) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(d);

/** Linha de uma lista de valores: rótulo à esquerda, número à direita. Sem caixas. */
function Item({
  rotulo,
  detalhe,
  children,
}: {
  rotulo: string;
  detalhe?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-linha py-2">
      <dt className="min-w-0">
        <span className="block">{rotulo}</span>
        {detalhe ? <span className="rotulo block text-tinta-fraca">{detalhe}</span> : null}
      </dt>
      <dd className="numeral shrink-0 text-right">{children}</dd>
    </div>
  );
}

const plural = (n: number, singular: string, pluralForma: string) => (n === 1 ? singular : pluralForma);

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
    <div className="flex flex-col gap-8 md:gap-12">
      <header className="flex flex-wrap items-center gap-2">
        <p className="rotulo text-tinta-muda">Diagnóstico{exemplo ? "" : ` · ${nomeDoArquivo}`}</p>
        {exemplo ? <Selo tom="detectado">Dados de exemplo · fictícios</Selo> : null}
        {r.periodo ? (
          <p className="rotulo text-tinta-fraca">
            {data(r.periodo.inicio)} a {data(r.periodo.fim)}
          </p>
        ) : null}
      </header>

      {r.oportunidades.length === 0 ? (
        <EstadoVazio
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
        <section className="flex flex-col gap-6 md:gap-8">
          <div>
            <Metrica
              caracteres={formatar(r.detectadoTotal).length}
              rotulo="Dinheiro detectado"
              destaque
              tom="acento"
              contexto={
                <>
                  em {r.oportunidades.length} {plural(r.oportunidades.length, "oportunidade", "oportunidades")}.
                  Valor detectado, <strong className="font-normal text-tinta">não receita garantida</strong>.
                </>
              }
            >
              <Dinheiro centavos={r.detectadoTotal} />
            </Metrica>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-5">
            <h2 className="rotulo text-tinta-muda">De onde vem</h2>
            <dl className="mt-1">
              <Item
                rotulo="Orçamentos perdidos"
                detalhe={`${r.orcamentosPerdidos.quantidade} ${plural(r.orcamentosPerdidos.quantidade, "orçamento", "orçamentos")}`}
              >
                <Dinheiro centavos={r.orcamentosPerdidos.valor} />
              </Item>
              <Item
                rotulo="Retornos vencidos"
                detalhe={`${r.retornosVencidos.quantidade} ${plural(r.retornosVencidos.quantidade, "veículo", "veículos")} · estimativa`}
              >
                <Dinheiro centavos={r.retornosVencidos.valor} />
              </Item>
              <Item rotulo="Com telefone" detalhe="dá para trabalhar hoje">
                <Dinheiro centavos={r.comContato} />
              </Item>
              <Item rotulo="Sem telefone" detalhe="falta cadastro">
                <Dinheiro centavos={r.semContato} />
              </Item>
            </dl>
          </div>

          <div className="min-w-0 lg:col-span-5 lg:col-start-8">
            <h2 className="rotulo text-tinta-muda">No período</h2>
            <dl className="mt-1">
              <Item rotulo="Taxa de aprovação" detalhe="aprovados sobre decididos">
                {r.taxaDeAprovacao === null ? (
                  <span className="text-tinta-muda">Dados insuficientes</span>
                ) : (
                  formatarPontosBase(r.taxaDeAprovacao)
                )}
              </Item>
              <Item
                rotulo="Aprovado"
                detalhe={`${r.aprovados.quantidade} ${plural(r.aprovados.quantidade, "serviço", "serviços")}`}
              >
                <Dinheiro centavos={r.aprovados.valor} />
              </Item>
              <Item
                rotulo="Em aberto"
                detalhe={`${r.emAberto.quantidade} ${plural(r.emAberto.quantidade, "orçamento", "orçamentos")} ainda dentro da validade`}
              >
                <Dinheiro centavos={r.emAberto.valor} />
              </Item>
            </dl>
          </div>
          </div>
        </section>
      )}

      {r.oportunidades.length > 0 ? (
        <section>
          <h2 className="rotulo text-tinta-muda">
            Oportunidades · {r.oportunidades.length}, da maior para a menor
          </h2>
          <div className="mt-2">
            <Oportunidades itens={r.oportunidades} />
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="rotulo text-tinta-muda">Conferência da leitura</h2>
        <div className="mt-2">
          <Conferencia
            totalDeLinhas={leitura.totalDeLinhas}
            aceitas={leitura.aceitas}
            rejeitadas={leitura.rejeitadas}
            duplicadas={leitura.duplicadas}
          />
        </div>
      </section>

      <footer className="flex flex-wrap items-center gap-3 border-t border-linha pt-4 print:hidden">
        <Botao variante="secundario" onClick={aoAnalisarOutro}>
          Analisar outro arquivo
        </Botao>
        <Botao variante="texto" onClick={() => window.print()}>
          Imprimir ou salvar em PDF
        </Botao>
        <p className="max-w-[56ch] text-tinta-fraca">
          Tudo foi calculado neste computador. O arquivo não foi enviado nem gravado.
        </p>
      </footer>
    </div>
  );
}
