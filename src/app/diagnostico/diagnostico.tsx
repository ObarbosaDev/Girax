"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Botao } from "@/components/ui/button";
import { Esqueleto } from "@/components/ui/skeleton";
import { EstadoErro } from "@/components/girax/estados";
import { analisar, dataDeHoje, type Relatorio as DadosDoRelatorio } from "@/modules/diagnostico/analisar";
import type { CampoObrigatorio } from "@/modules/diagnostico/cabecalho";
import { gerarCsvDeExemplo } from "@/modules/diagnostico/exemplo";
import {
  LIMITE_DE_BYTES,
  LIMITE_DE_LINHAS,
  importarCsv,
  type ResultadoDaImportacao,
} from "@/modules/diagnostico/importar";
import { decodificarArquivo } from "@/modules/diagnostico/texto";
import { Relatorio } from "./relatorio";

type Leitura = Extract<ResultadoDaImportacao, { ok: true }>;

type ErroDeLeitura =
  | { codigo: "arquivo_vazio" }
  | { codigo: "colunas_faltando"; faltando: CampoObrigatorio[] }
  | { codigo: "limite_excedido" }
  | { codigo: "arquivo_grande" }
  | { codigo: "ilegivel" };

type Estado =
  | { tipo: "inicial" }
  | { tipo: "lendo"; nome: string }
  | { tipo: "erro"; erro: ErroDeLeitura }
  | { tipo: "pronto"; nome: string; exemplo: boolean; leitura: Leitura; relatorio: DadosDoRelatorio };

const ROTULO_DO_CAMPO: Record<CampoObrigatorio, string> = {
  data: "Data",
  placa: "Placa",
  valor: "Valor",
  status: "Status",
};

function mensagemDoErro(erro: ErroDeLeitura): { titulo: string; descricao: string } {
  switch (erro.codigo) {
    case "arquivo_vazio":
      return {
        titulo: "O arquivo está vazio",
        descricao: "Não encontrei nenhuma linha. Exporte o CSV do sistema da oficina de novo e tente outra vez.",
      };
    case "colunas_faltando":
      return {
        titulo: "Faltam colunas no arquivo",
        descricao: `Não encontrei: ${erro.faltando.map((c) => ROTULO_DO_CAMPO[c]).join(", ")}. A primeira linha precisa ter os nomes das colunas: data, placa, valor e status.`,
      };
    case "limite_excedido":
      return {
        titulo: "O arquivo tem linhas demais",
        descricao: `O limite é de ${LIMITE_DE_LINHAS.toLocaleString("pt-BR")} linhas. Exporte um período menor e tente de novo.`,
      };
    case "arquivo_grande":
      return {
        titulo: "O arquivo é grande demais",
        descricao: `O limite é de ${LIMITE_DE_BYTES / 1024 / 1024} MB. Exporte um período menor e tente de novo.`,
      };
    case "ilegivel":
      return {
        titulo: "Não consegui ler o arquivo",
        descricao: "Confira se é um CSV exportado do sistema da oficina, e não uma planilha .xlsx. Depois tente de novo.",
      };
  }
}

/** Deixa o navegador desenhar o estado de carregamento antes do cálculo. */
const proximoQuadro = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export function Diagnostico() {
  const [estado, setEstado] = useState<Estado>({ tipo: "inicial" });
  const entrada = useRef<HTMLInputElement>(null);

  async function processar(texto: string, nome: string, exemplo: boolean) {
    const leitura = importarCsv(texto);
    if (!leitura.ok) {
      setEstado({
        tipo: "erro",
        erro: leitura.erro === "colunas_faltando"
          ? { codigo: "colunas_faltando", faltando: leitura.faltando }
          : { codigo: leitura.erro },
      });
      return;
    }
    const relatorio = analisar(leitura.aceitas, { hoje: dataDeHoje() });
    setEstado({ tipo: "pronto", nome, exemplo, leitura, relatorio });
  }

  async function aoEscolherArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = ""; // permite escolher o mesmo arquivo outra vez
    if (!arquivo) return;

    setEstado({ tipo: "lendo", nome: arquivo.name });
    await proximoQuadro();

    if (arquivo.size > LIMITE_DE_BYTES) {
      setEstado({ tipo: "erro", erro: { codigo: "arquivo_grande" } });
      return;
    }
    try {
      const texto = decodificarArquivo(await arquivo.arrayBuffer());
      await processar(texto, arquivo.name, false);
    } catch {
      setEstado({ tipo: "erro", erro: { codigo: "ilegivel" } });
    }
  }

  async function usarExemplo() {
    setEstado({ tipo: "lendo", nome: "dados de exemplo" });
    await proximoQuadro();
    await processar(gerarCsvDeExemplo(dataDeHoje()), "dados de exemplo", true);
  }

  const voltar = () => setEstado({ tipo: "inicial" });

  return (
    <main className="mx-auto flex w-full max-w-[1184px] flex-1 flex-col px-2 py-3 md:px-4 md:py-6 lg:px-8">
      <input
        ref={entrada}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        aria-label="Escolher o arquivo CSV"
        onChange={aoEscolherArquivo}
        tabIndex={-1}
      />

      {estado.tipo === "inicial" ? (
        <section className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="rotulo text-tinta-muda">Diagnóstico de receita perdida</p>
            <h1 className="metrica mt-2 uppercase text-tinta">Quanto dinheiro está parado na sua oficina?</h1>
            <p className="mt-3 max-w-[52ch] text-tinta-muda">
              Escolha o arquivo CSV de orçamentos do sistema da oficina. Em segundos você vê, em reais, o que ficou
              sem aprovação e quais clientes já passaram da hora de voltar.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Botao onClick={() => entrada.current?.click()}>Escolher o arquivo CSV</Botao>
              <Botao variante="secundario" onClick={usarExemplo}>
                Ver com dados de exemplo
              </Botao>
            </div>
            <p className="mt-3 max-w-[52ch] text-tinta-fraca">
              O arquivo é lido neste computador. Nada é enviado nem gravado.
            </p>
          </div>

          <div className="lg:col-span-5">
            <h2 className="rotulo text-tinta-muda">O arquivo precisa ter, na primeira linha</h2>
            <dl className="mt-1">
              {[
                ["Data", "do orçamento, como 27/11/2026"],
                ["Placa", "do veículo"],
                ["Valor", "em reais, como 1.280,50"],
                ["Status", "aprovado, recusado ou pendente"],
              ].map(([nome, detalhe]) => (
                <div key={nome} className="flex items-baseline justify-between gap-3 border-b border-linha py-2">
                  <dt className="rotulo text-tinta">{nome}</dt>
                  <dd className="text-right text-tinta-muda">{detalhe}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-tinta-muda">
              Ajuda, mas é opcional: <span className="text-tinta">cliente, telefone, serviço e quilometragem</span>.
              Sem telefone, o relatório mostra o dinheiro, mas não diz quem dá para chamar hoje.
            </p>
          </div>
        </section>
      ) : null}

      {estado.tipo === "lendo" ? (
        <section role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-6">
          <p className="rotulo text-tinta-muda">Lendo {estado.nome}</p>
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <Esqueleto className="h-2" />
              <Esqueleto className="mt-2 h-6 w-4/5 lg:h-[144px]" />
              <Esqueleto className="mt-2 h-2 w-3/5" />
            </div>
            <div className="flex flex-col gap-2 lg:col-span-5">
              {Array.from({ length: 4 }, (_, i) => (
                <Esqueleto key={i} className="h-3" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {Array.from({ length: 6 }, (_, i) => (
              <Esqueleto key={i} className="h-6" />
            ))}
          </div>
          <span className="sr-only">Lendo o arquivo. Isso leva alguns segundos.</span>
        </section>
      ) : null}

      {estado.tipo === "erro" ? (
        <section className="flex flex-col gap-6">
          <p className="rotulo text-tinta-muda">Diagnóstico de receita perdida</p>
          <EstadoErro {...mensagemDoErro(estado.erro)} aoTentarDeNovo={voltar} rotuloDoBotao="Escolher outro arquivo" />
        </section>
      ) : null}

      {estado.tipo === "pronto" ? (
        <Relatorio
          relatorio={estado.relatorio}
          leitura={{
            totalDeLinhas: estado.leitura.totalDeLinhas,
            aceitas: estado.leitura.aceitas.length,
            rejeitadas: estado.leitura.rejeitadas,
            duplicadas: estado.leitura.duplicadas,
          }}
          nomeDoArquivo={estado.nome}
          exemplo={estado.exemplo}
          aoAnalisarOutro={voltar}
        />
      ) : null}
    </main>
  );
}
