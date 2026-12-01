import type { Metadata } from "next";
import { Hodometro, Mostrador } from "@/components/girax/hodometro";
import { Pagina } from "@/components/girax/pagina";
import { BotaoLink } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { contarDaUnidade } from "@/modules/veiculos/servico";
import { GraficoDeLinha } from "@/components/graficos/grafico-de-linha";
import { analisar, dataDeHoje } from "@/modules/diagnostico/analisar";
import { gerarCsvDeExemplo } from "@/modules/diagnostico/exemplo";
import { importarCsv } from "@/modules/diagnostico/importar";
import { gerarDesempenhoDeExemplo } from "@/modules/painel/desempenho";
import { CartaoDeOrcamento } from "@/components/girax/cartoes/cartao-de-orcamento";
import { EtiquetaDePeca } from "@/components/girax/cartoes/etiqueta-de-peca";
import { MostradorDeIndicador } from "@/components/girax/cartoes/mostrador-de-indicador";
import { LinhaDeMovimento, LinhaDeServico, Prateleira, Secao } from "./painel-secoes";

export const metadata: Metadata = { title: "Painel | Girax" };

const ETAPAS: Record<string, { icone: NomeDeIcone; situacao: string; situacaoIcone: NomeDeIcone }> = {
  Aguardando: { icone: "relogio", situacao: "Esperando um box", situacaoIcone: "relogio" },
  "Em execução": { icone: "engrenagem", situacao: "Na mão do mecânico", situacaoIcone: "chave" },
  "Aguardando peça": { icone: "filtro", situacao: "Parados sem peça", situacaoIcone: "alerta" },
  Pronto: { icone: "check", situacao: "Prontos para entregar", situacaoIcone: "check" },
};

/** Um passo do caminho até o primeiro dinheiro detectado. */
function Passo({
  icone,
  titulo,
  texto,
  feito,
  acao,
}: {
  icone: NomeDeIcone;
  titulo: string;
  texto: string;
  feito: boolean;
  acao?: React.ReactNode;
}) {
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-md border-t border-linha px-1 py-2 first:border-t-0">
      <Icone nome={feito ? "check" : icone} className="size-[26px] text-acento-texto" />
      <div className="min-w-0">
        <p className="font-semibold text-tinta">{titulo}</p>
        <p className="text-rotulo text-tinta-fraca">{texto}</p>
      </div>
      {acao}
    </li>
  );
}

export default async function PaginaDoPainel() {
  const { usuario, unidade } = await exigirContexto();
  const totais = await contarDaUnidade(obterBanco(), unidade.unidadeId);
  const podeRegistrar = podeExecutar(unidade.papel, "registrar_veiculo_diagnostico");
  const primeiroNome = usuario.nome.split(/\s+/)[0];
  const hoje = dataDeHoje();
  const leitura = importarCsv(gerarCsvDeExemplo(hoje));
  const oportunidades = leitura.ok ? analisar(leitura.aceitas, { hoje }).oportunidades.filter((o) => o.temContato).slice(0, 8) : [];
  const desempenho = gerarDesempenhoDeExemplo(hoje);
  const maiorServico = desempenho.porServico[0]?.valor ?? 0;
  const totalDoMes = desempenho.mes.reduce((t, v) => t + v, 0);
  const hora = new Date().getHours();
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  const comCliente = totais.veiculos === 0 ? null : Math.round((totais.veiculosComCliente * 10_000) / totais.veiculos);

  return (
    <Pagina className="max-w-[1440px]">
      {/* Abertura centralizada: etiqueta, título com uma palavra em dourado, subtítulo e uma única chamada */}
      <header className="mx-auto flex max-w-[760px] flex-col items-center pt-4 text-center md:pt-6">
        <p className="mb-2 inline-flex items-center gap-1 bg-superficie-3 py-[6px] pr-2 pl-[6px] text-rotulo font-medium text-tinta-muda tecla [--chanfro:8px]">
          <span className="fundo-ouro px-1 font-bold text-sobre-acento">Hoje</span>
          {unidade.nome}, {saudacao.toLowerCase()}, {primeiroNome}
        </p>
        <h1 className="font-display text-[56px] leading-[56px] font-extrabold text-tinta md:text-[88px] md:leading-[88px]">
          Veja o que está <span className="text-acento-texto">parado</span> e quanto vale
        </h1>
        <p className="mt-2 mb-3 max-w-[56ch] text-[17px] leading-[26px] text-tinta-muda">
          O Girax cruza os orçamentos e os retornos da oficina e mostra, em reais, quem chamar hoje.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <BotaoLink href="/app/oportunidades">Chamar quem está esperando</BotaoLink>
          <BotaoLink href="/diagnostico" variante="secundario">
            Importar CSV
          </BotaoLink>
        </div>
      </header>

      {/* O momento memorável: o número gira ao carregar */}
      <section
        data-tema="escuro"
        aria-label="Resumo da unidade"
        className="instrumentos grid items-center gap-4 px-3 pt-4 pb-5 md:px-5 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-5"
      >
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-tinta-muda">
            <Icone nome="carro-lado" className="text-acento-texto" />
            Veículos nesta unidade
          </p>
          <Hodometro valor={totais.veiculos} tipo="inteiro" preencher={4} max={112} className="my-2" />
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-1">
              <Icone nome="usuario" className="text-acento-texto" />
              <div>
                <b className="numeral block text-[17px] leading-[20px] font-semibold text-tinta">
                  {totais.clientes.toLocaleString("pt-BR")}
                </b>
                <span className="text-rotulo text-tinta-fraca">clientes cadastrados</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Icone nome="whatsapp" className="text-acento-texto" />
              <div>
                <b className="numeral block text-[17px] leading-[20px] font-semibold text-tinta">
                  {totais.veiculosComCliente.toLocaleString("pt-BR")}
                </b>
                <span className="text-rotulo text-tinta-fraca">veículos com cliente para chamar</span>
              </div>
            </div>
          </div>
        </div>
        <Mostrador pontosBase={comCliente} rotulo="Veículos com cliente" />
      </section>

      <Secao id="chamar" numero="01" titulo="Para chamar hoje" atalho={{ href: "/app/oportunidades", texto: "Ver todas" }}>
        <Prateleira rotulo="Oportunidades com telefone">
          {oportunidades.map((o) => (
            <li key={`${o.placa}-${o.linha}`} className="shrink-0">
              <CartaoDeOrcamento o={o} />
            </li>
          ))}
        </Prateleira>
        <p className="text-rotulo font-normal text-tinta-fraca">Dados de exemplo, calculados pelo mesmo motor do diagnóstico.</p>
      </Secao>

      <Secao id="mes" numero="02" titulo="Seu mês">
        <div className="painel bg-superficie p-3">
          <p className="mb-1 font-semibold text-tinta">Faturamento por dia</p>
          <GraficoDeLinha atual={desempenho.mes} anterior={desempenho.mesAnterior} />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {desempenho.indicadores.map((i) => (
            <MostradorDeIndicador key={i.id} i={i} />
          ))}
        </div>
      </Secao>

      <Secao id="patio" numero="03" titulo="Pátio agora">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {desempenho.ordensPorEtapa.map((e, i) => {
            const etapa = ETAPAS[e.etapa] ?? ETAPAS.Aguardando;
            return (
              <EtiquetaDePeca
                key={e.etapa}
                icone={etapa.icone}
                rotulo={e.etapa}
                numero={e.quantidade}
                unidade="carros"
                situacao={etapa.situacao}
                situacaoIcone={etapa.situacaoIcone}
                regua={{ valor: e.quantidade, fim: 12 }}
                destaque={i === 1}
              />
            );
          })}
        </div>
      </Secao>

      <div className="grid gap-5 lg:grid-cols-2">
        <Secao id="servicos" numero="04" titulo="O que mais fatura">
          <ul className="painel flex flex-col gap-2 bg-superficie p-3">
            {desempenho.porServico.slice(0, 6).map((s, i) => (
              <LinhaDeServico
                key={s.servico}
                servico={s.servico}
                valor={s.valor}
                maximo={maiorServico}
                posicao={i}
                participacao={totalDoMes === 0 ? "0%" : `${Math.round((s.valor * 100) / totalDoMes)}%`}
              />
            ))}
          </ul>
        </Secao>
        <Secao id="movimento" numero="05" titulo="Movimento de hoje">
          <ul className="painel bg-superficie p-3">
            {desempenho.movimentacoes.slice(0, 7).map((m, i, todas) => (
              <LinhaDeMovimento key={`${m.hora}-${m.placa}`} m={m} ultima={i === todas.length - 1} />
            ))}
          </ul>
        </Secao>
      </div>
      <p className="text-rotulo font-normal text-tinta-fraca">Gráficos, pátio e movimento são dados de exemplo até o orçamento e a ordem de serviço existirem no Girax.</p>

      <section className="painel p-3 md:p-4" aria-labelledby="caminho">
        <h2 id="caminho" className="flex items-center gap-1 font-display text-[28px] leading-[28px] font-extrabold">
          O caminho até o primeiro dinheiro detectado
        </h2>
        <p className="mt-[2px] mb-2 text-tinta-fraca">Três passos, e o relatório mostra, em reais, o que está parado.</p>
        <ul>
          <Passo
            icone="carro"
            titulo="Registrar os veículos"
            texto="Placa, modelo e quilometragem, direto do celular."
            feito={totais.veiculos > 0}
            acao={
              podeRegistrar ? (
                <BotaoLink href="/app/veiculos/novo" variante="secundario" tamanho="pequeno">
                  Registrar
                </BotaoLink>
              ) : null
            }
          />
          <Passo
            icone="whatsapp"
            titulo="Ligar cada veículo ao cliente"
            texto="Com o telefone, o cliente entra na fila para receber orçamento e lembrete."
            feito={totais.veiculos > 0 && totais.veiculosComCliente === totais.veiculos}
          />
          <Passo
            icone="arquivo"
            titulo="Importar o CSV de orçamentos"
            texto="O arquivo é lido no seu computador e não é enviado."
            feito={false}
            acao={
              <BotaoLink href="/diagnostico" variante="secundario" tamanho="pequeno">
                Importar
              </BotaoLink>
            }
          />
        </ul>
      </section>
    </Pagina>
  );
}
