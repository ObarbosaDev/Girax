import type { Metadata } from "next";
import { Hodometro, Mostrador } from "@/components/girax/hodometro";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { BotaoLink } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { contarDaUnidade } from "@/modules/veiculos/servico";

export const metadata: Metadata = { title: "Painel · Girax" };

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
      <span className="grid size-6 place-items-center rounded-md border border-linha bg-superficie-2 text-acento-texto">
        <Icone nome={feito ? "check" : icone} className="size-[26px]" />
      </span>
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
  const comCliente = totais.veiculos === 0 ? null : Math.round((totais.veiculosComCliente * 10_000) / totais.veiculos);

  return (
    <Pagina>
      <CabecalhoDaPagina
        rotulo={unidade.nome}
        titulo={`Olá, ${primeiroNome}`}
        acao={
          <div className="flex flex-wrap gap-1">
            <BotaoLink href="/diagnostico" variante="secundario">
              <Icone nome="arquivo" />
              Importar CSV
            </BotaoLink>
            {podeRegistrar ? (
              <BotaoLink href="/app/veiculos/novo">
                <Icone nome="carro" />
                Registrar veículo
              </BotaoLink>
            ) : null}
          </div>
        }
      />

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
              <span className="vidro grid size-[36px] place-items-center rounded-sm text-acento-texto">
                <Icone nome="usuario" />
              </span>
              <div>
                <b className="numeral block text-[17px] leading-5 font-semibold text-tinta">
                  {totais.clientes.toLocaleString("pt-BR")}
                </b>
                <span className="text-rotulo text-tinta-fraca">clientes cadastrados</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="vidro grid size-[36px] place-items-center rounded-sm text-acento-texto">
                <Icone nome="whatsapp" />
              </span>
              <div>
                <b className="numeral block text-[17px] leading-5 font-semibold text-tinta">
                  {totais.veiculosComCliente.toLocaleString("pt-BR")}
                </b>
                <span className="text-rotulo text-tinta-fraca">veículos com cliente para chamar</span>
              </div>
            </div>
          </div>
        </div>
        <Mostrador pontosBase={comCliente} rotulo="Veículos com cliente" />
      </section>

      <section className="rounded-lg border border-linha bg-superficie p-3 md:p-4" aria-labelledby="caminho">
        <h2 id="caminho" className="flex items-center gap-1 text-[18px] leading-6 font-semibold">
          <Icone nome="moedas" className="text-acento-texto" />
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
