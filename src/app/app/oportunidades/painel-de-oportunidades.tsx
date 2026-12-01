"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Selo } from "@/components/ui/badge";
import { Botao, BotaoLink } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";
import { Selecao } from "@/components/ui/select";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Placa } from "@/components/girax/placa";
import { formatarPontosBase, type Centavos } from "@/lib/dinheiro";
import type { MotivoDaOportunidade, Oportunidade } from "@/modules/diagnostico/analisar";
import {
  contarPorAba,
  filtrar,
  linkDoWhatsApp,
  mensagemDeWhatsApp,
  ordenar,
  type Aba,
  type CampoDeOrdem,
  type Direcao,
} from "@/modules/diagnostico/oportunidades";
import { iconeDoServico } from "@/modules/veiculos/icone-do-servico";
import { cn } from "@/lib/utils";

export interface ResumoDasOportunidades {
  detectado: Centavos;
  comContato: Centavos;
  semContato: Centavos;
  taxaDeAprovacao: number | null;
  emAberto: { quantidade: number; valor: Centavos };
}

const ABAS: readonly { id: Aba; rotulo: string }[] = [
  { id: "todas", rotulo: "Todas" },
  { id: "orcamentos", rotulo: "Orçamentos perdidos" },
  { id: "retornos", rotulo: "Retornos vencidos" },
  { id: "sem_telefone", rotulo: "Sem telefone" },
];

const ORDENS: readonly { id: string; rotulo: string; campo: CampoDeOrdem; direcao: Direcao }[] = [
  { id: "valor-desc", rotulo: "Maior valor", campo: "valor", direcao: "desc" },
  { id: "valor-asc", rotulo: "Menor valor", campo: "valor", direcao: "asc" },
  { id: "idade-desc", rotulo: "Mais antigas", campo: "idade", direcao: "desc" },
  { id: "idade-asc", rotulo: "Mais recentes", campo: "idade", direcao: "asc" },
];

const MOTIVO: Record<MotivoDaOportunidade, { texto: string; icone: NomeDeIcone }> = {
  recusado: { texto: "Recusado", icone: "x" },
  expirado: { texto: "Sem resposta", icone: "relogio" },
  revisao_vencida: { texto: "Revisão vencida", icone: "chave" },
};

const idDe = (o: Oportunidade) => `${o.tipo}-${o.placa}-${o.linha}`;
const idade = (dias: number) => (dias === 1 ? "1 dia" : `${dias} dias`);

function Motivo({ o }: { o: Oportunidade }) {
  const m = MOTIVO[o.motivo];
  return (
    <Selo tom={o.estimativa ? "detectado" : "neutro"}>
      <Icone nome={m.icone} />
      {m.texto}
    </Selo>
  );
}

/** Uma célula do resumo. As células dividem o mesmo painel: separadas por filete, não por caixa. */
function Celula({ rotulo, destaque, children, legenda }: { rotulo: string; destaque?: boolean; children: ReactNode; legenda?: string }) {
  return (
    <div className="min-w-0 px-2 py-2 shadow-[inset_1px_0_0_var(--linha)] md:px-3 first:shadow-none max-xl:odd:shadow-none last:col-span-2 xl:last:col-span-1">
      <p className="text-rotulo text-tinta-fraca">{rotulo}</p>
      <p className={cn("numeral font-display text-[24px] leading-[30px] font-extrabold md:text-[30px] md:leading-[34px]", destaque ? "text-acento-texto" : "text-tinta")}>
        {children}
      </p>
      {legenda ? <p className="text-rotulo font-normal text-tinta-fraca">{legenda}</p> : null}
    </div>
  );
}

/**
 * Tela operacional: resumo em faixa, abas, busca, ordem, tabela e o painel de detalhe ao lado. Tudo roda no
 * navegador sobre a lista recebida do servidor.
 */
export function PainelDeOportunidades({
  oportunidades,
  resumo,
  nomeDaUnidade,
}: {
  oportunidades: readonly Oportunidade[];
  resumo: ResumoDasOportunidades;
  nomeDaUnidade: string;
}) {
  const [aba, setAba] = useState<Aba>("todas");
  const [busca, setBusca] = useState("");
  const [ordemId, setOrdemId] = useState("valor-desc");
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [copiada, setCopiada] = useState(false);

  const contagens = useMemo(() => contarPorAba(oportunidades), [oportunidades]);
  const ordem = ORDENS.find((o) => o.id === ordemId) ?? ORDENS[0];
  const visiveis = useMemo(
    () => ordenar(filtrar(oportunidades, { aba, busca }), ordem.campo, ordem.direcao),
    [oportunidades, aba, busca, ordem],
  );
  const selecionada = visiveis.find((o) => idDe(o) === escolhida) ?? visiveis[0] ?? null;
  const totalDaLista = visiveis.reduce((t, o) => t + o.valor, 0);

  const mensagem = selecionada ? mensagemDeWhatsApp(selecionada, nomeDaUnidade) : "";
  const link = selecionada ? linkDoWhatsApp(selecionada.telefone, mensagem) : null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopiada(true);
      setTimeout(() => setCopiada(false), 2000);
    } catch {
      setCopiada(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Resumo: um painel só, dividido em células */}
      <section aria-label="Resumo" className="painel grid grid-cols-2 xl:grid-cols-5">
        <Celula rotulo="Dinheiro detectado" destaque>
          <Dinheiro centavos={resumo.detectado} />
        </Celula>
        <Celula rotulo="Com telefone" legenda="dá para chamar hoje">
          <Dinheiro centavos={resumo.comContato} />
        </Celula>
        <Celula rotulo="Sem telefone" legenda="falta cadastro">
          <Dinheiro centavos={resumo.semContato} />
        </Celula>
        <Celula rotulo="Taxa de aprovação" legenda="aprovados sobre decididos">
          {resumo.taxaDeAprovacao === null ? "Sem dados" : formatarPontosBase(resumo.taxaDeAprovacao)}
        </Celula>
        <Celula rotulo="Em aberto" legenda={`${resumo.emAberto.quantidade} orçamentos na validade`}>
          <Dinheiro centavos={resumo.emAberto.valor} />
        </Celula>
      </section>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Lista */}
        <section aria-label="Lista de oportunidades" className="painel min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-linha px-3 pt-2">
            {ABAS.map((a) => {
              const ativa = a.id === aba;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAba(a.id)}
                  aria-pressed={ativa}
                  className={cn(
                    "-mb-px flex h-6 items-center gap-1 border-b-[3px] font-semibold transition-colors",
                    ativa ? "border-acento text-tinta" : "border-transparent text-tinta-fraca hover:text-tinta",
                  )}
                >
                  {a.rotulo}
                  <span className="numeral text-rotulo font-semibold text-tinta-fraca">{contagens[a.id]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 px-3 py-2">
            <div className="relative min-w-[200px] flex-1">
              <Icone nome="busca" className="pointer-events-none absolute top-1/2 left-2 size-[18px] -translate-y-1/2 text-tinta-fraca" />
              <Entrada
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Placa, cliente ou serviço"
                aria-label="Filtrar oportunidades"
                autoComplete="off"
                className="h-5 pl-5 text-rotulo"
              />
            </div>
            <div className="w-[170px]">
              <Selecao value={ordemId} onChange={(e) => setOrdemId(e.target.value)} aria-label="Ordem da lista" className="h-5 text-rotulo">
                {ORDENS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.rotulo}
                  </option>
                ))}
              </Selecao>
            </div>
          </div>

          {visiveis.length === 0 ? (
            <div className="px-3 pb-4">
              <p className="font-semibold text-tinta">Nenhuma oportunidade aqui</p>
              <p className="mt-[2px] max-w-[52ch] text-tinta-muda">
                {busca ? `Nada bate com “${busca}” nesta aba.` : "Esta aba está vazia."} Limpe a busca ou escolha outra aba.
              </p>
              {busca ? (
                <Botao variante="secundario" tamanho="pequeno" className="mt-2" onClick={() => setBusca("")}>
                  Limpar busca
                </Botao>
              ) : null}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <caption className="sr-only">Oportunidades detectadas</caption>
                  <thead>
                    <tr className="h-5 text-rotulo text-tinta-fraca">
                      <th scope="col" className="pl-3 font-semibold">Placa</th>
                      <th scope="col" className="px-2 font-semibold">Cliente</th>
                      <th scope="col" className="px-2 font-semibold">Motivo</th>
                      <th scope="col" className="pr-3 pl-2 text-right font-semibold">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiveis.map((o) => {
                      const ativa = selecionada ? idDe(o) === idDe(selecionada) : false;
                      return (
                        <tr
                          key={idDe(o)}
                          tabIndex={0}
                          aria-selected={ativa}
                          onClick={() => setEscolhida(idDe(o))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setEscolhida(idDe(o));
                            }
                          }}
                          className={cn(
                            "h-[56px] cursor-pointer border-t border-linha transition-colors focus-visible:outline-offset-[-3px]",
                            ativa ? "bg-superficie-2 shadow-[inset_4px_0_0_var(--acento)]" : "hover:bg-superficie-2",
                          )}
                        >
                          <td className="pl-3">
                            <Placa valor={o.placa} tamanho="sm" />
                          </td>
                          <td className="max-w-[240px] px-2">
                            <p className="truncate font-semibold text-tinta" title={o.cliente}>
                              {o.cliente ?? <span className="font-normal text-tinta-fraca">Sem nome</span>}
                            </p>
                            <p className="flex items-center gap-1 text-rotulo font-normal text-tinta-fraca">
                              <Icone nome={iconeDoServico(o.servico)} className="size-[14px] shrink-0" />
                              <span className="truncate">{o.servico ?? "Serviço não informado"}</span>
                              {o.temContato ? null : <span className="shrink-0 text-tinta-muda">sem telefone</span>}
                            </p>
                          </td>
                          <td className="px-2">
                            <Motivo o={o} />
                          </td>
                          <td className="numeral pr-3 pl-2 text-right">
                            <p className="font-semibold">
                              {o.estimativa ? <span className="font-normal text-tinta-fraca">≈ </span> : null}
                              <Dinheiro centavos={o.valor} />
                            </p>
                            <p className="text-rotulo font-normal text-tinta-fraca">{idade(o.idadeEmDias)}</p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="flex flex-wrap items-center justify-between gap-1 border-t border-linha px-3 py-2 text-rotulo font-normal text-tinta-fraca">
                <span>
                  {visiveis.length} de {oportunidades.length} oportunidades
                </span>
                <span>
                  Soma da lista: <Dinheiro centavos={totalDaLista} className="font-semibold text-tinta" />
                </span>
              </p>
            </>
          )}
        </section>

        {/* Detalhe */}
        <aside aria-label="Detalhe da oportunidade" className="painel self-start p-3 lg:sticky lg:top-3">
          {selecionada ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <Placa valor={selecionada.placa} tamanho="lg" />
                <Motivo o={selecionada} />
              </div>

              <div>
                <p className="line-clamp-2 font-display text-[24px] leading-[26px] font-extrabold" title={selecionada.cliente}>{selecionada.cliente ?? "Cliente sem nome"}</p>
                <p className="numeral mt-[2px] text-tinta-muda">{selecionada.telefone ?? "Sem telefone cadastrado"}</p>
              </div>

              <dl className="grid grid-cols-2 border-y border-linha py-2">
                <div>
                  <dt className="text-rotulo text-tinta-fraca">{selecionada.estimativa ? "Valor estimado" : "Valor do orçamento"}</dt>
                  <dd className="numeral font-display text-[34px] leading-[38px] font-extrabold text-acento-texto">
                    <Dinheiro centavos={selecionada.valor} />
                  </dd>
                </div>
                <div className="border-l border-linha pl-3">
                  <dt className="text-rotulo text-tinta-fraca">{selecionada.tipo === "retorno_vencido" ? "Última revisão" : "Enviado"}</dt>
                  <dd className="numeral font-display text-[34px] leading-[38px] font-extrabold">há {idade(selecionada.idadeEmDias)}</dd>
                </div>
              </dl>

              <div>
                <p className="flex items-center gap-1 text-rotulo font-semibold text-tinta-muda">
                  <Icone nome={iconeDoServico(selecionada.servico)} className="size-[16px]" />
                  {selecionada.servico ?? "Serviço não informado"}
                </p>
                <p className="mt-2 text-rotulo font-semibold text-tinta-muda">Mensagem pronta</p>
                <p className="mt-1 bg-superficie-2 p-2 text-tinta" data-testid="mensagem">
                  {mensagem}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {link ? (
                  <BotaoLink href={link} target="_blank" rel="noopener noreferrer">
                    Chamar no WhatsApp
                  </BotaoLink>
                ) : (
                  <p className="text-tinta-muda">Sem telefone válido. Cadastre o telefone para chamar o cliente.</p>
                )}
                <Botao variante="secundario" onClick={copiar}>
                  {copiada ? "Mensagem copiada" : "Copiar mensagem"}
                </Botao>
              </div>
              {selecionada.estimativa ? (
                <p className="text-rotulo font-normal text-tinta-fraca">Estimativa: a mediana dos serviços aprovados deste veículo. Não é um orçamento.</p>
              ) : null}
            </div>
          ) : (
            <div>
              <Icone nome="carro-lado" className="size-[32px] text-acento-texto" />
              <p className="mt-1 font-display text-[28px] leading-[28px] font-extrabold">Escolha uma oportunidade</p>
              <p className="mt-1 text-tinta-muda">Os detalhes e a mensagem pronta aparecem aqui.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
