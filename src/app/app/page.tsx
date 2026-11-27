import type { Metadata } from "next";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { Metrica } from "@/components/girax/metrica";
import { EstadoVazio } from "@/components/girax/estados";
import { BotaoLink } from "@/components/ui/button";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { contarDaUnidade } from "@/modules/veiculos/servico";

export const metadata: Metadata = { title: "Painel · Girax" };

export default async function PaginaDoPainel() {
  const { unidade } = await exigirContexto();
  const totais = await contarDaUnidade(obterBanco(), unidade.unidadeId);
  const podeRegistrar = podeExecutar(unidade.papel, "registrar_veiculo_diagnostico");

  return (
    <Pagina>
      <CabecalhoDaPagina rotulo="Painel" titulo={unidade.nome} />

      {totais.veiculos === 0 ? (
        <EstadoVazio
          titulo="Nenhum veículo ainda"
          descricao="Registre o primeiro veículo da unidade. Ele passa a aparecer aqui, com o cliente e o histórico."
          acao={
            podeRegistrar ? (
              <BotaoLink href="/app/veiculos/novo">Registrar o primeiro veículo</BotaoLink>
            ) : (
              <p className="text-tinta-muda">Peça a um gerente ou dono para registrar os primeiros veículos.</p>
            )
          }
        />
      ) : (
        <section className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <Metrica rotulo="Veículos cadastrados" caracteres={String(totais.veiculos).length} className="lg:col-span-7">
            {totais.veiculos.toLocaleString("pt-BR")}
          </Metrica>
          <Metrica rotulo="Clientes" caracteres={String(totais.clientes).length} className="lg:col-span-5">
            {totais.clientes.toLocaleString("pt-BR")}
          </Metrica>
        </section>
      )}

      <section className="grid gap-3 border-t border-linha pt-4 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="rotulo text-tinta">Descubra o dinheiro parado</h2>
        </div>
        <div className="lg:col-span-7">
          <p className="max-w-[52ch] text-tinta-muda">
            Suba o CSV de orçamentos do sistema que você já usa e veja, em reais, o que ficou sem aprovação e quais
            clientes passaram da hora de voltar. O arquivo é lido no seu computador e não é enviado.
          </p>
          <div className="mt-3">
            <BotaoLink href="/diagnostico" variante="secundario">
              Abrir o diagnóstico
            </BotaoLink>
          </div>
        </div>
      </section>
    </Pagina>
  );
}
