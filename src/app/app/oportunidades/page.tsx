import type { Metadata } from "next";
import { Aviso } from "@/components/ui/alert";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { exigirContexto } from "@/lib/sessao";
import { analisar, dataDeHoje } from "@/modules/diagnostico/analisar";
import { gerarCsvDeExemplo } from "@/modules/diagnostico/exemplo";
import { importarCsv } from "@/modules/diagnostico/importar";
import { PainelDeOportunidades } from "./painel-de-oportunidades";

export const metadata: Metadata = { title: "Oportunidades | Girax" };

/**
 * Fila de oportunidades da unidade. Enquanto o orçamento não é gravado no banco, a tela roda o mesmo motor do
 * diagnóstico sobre os dados de exemplo, e diz isso na cara.
 */
export default async function PaginaDeOportunidades() {
  const { unidade } = await exigirContexto();
  const hoje = dataDeHoje();
  const leitura = importarCsv(gerarCsvDeExemplo(hoje));
  if (!leitura.ok) throw new Error("Os dados de exemplo das oportunidades não puderam ser lidos.");
  const relatorio = analisar(leitura.aceitas, { hoje });

  return (
    <Pagina className="max-w-[1440px]">
      <CabecalhoDaPagina rotulo={unidade.nome} titulo="Oportunidades" />
      <Aviso tom="informacao" titulo="Dados de exemplo">
        Estes orçamentos são de exemplo. Quando o orçamento for gravado no Girax, esta fila passa a mostrar os da sua unidade.
      </Aviso>
      <PainelDeOportunidades
        oportunidades={relatorio.oportunidades}
        nomeDaUnidade={unidade.nome}
        resumo={{
          detectado: relatorio.detectadoTotal,
          comContato: relatorio.comContato,
          semContato: relatorio.semContato,
          taxaDeAprovacao: relatorio.taxaDeAprovacao,
          emAberto: relatorio.emAberto,
        }}
      />
    </Pagina>
  );
}
