import Papa from "papaparse";
import type { Centavos } from "@/lib/dinheiro";
import { mapearCabecalho, type CampoObrigatorio } from "./cabecalho";
import { lerData, lerKm, lerValor, normalizarPlaca, normalizarStatus, type Status } from "./linha";
import { normalizar } from "./texto";

/** Limites do diagnóstico (docs/DIAGNOSTICO.md). */
export const LIMITE_DE_LINHAS = 50_000;
export const LIMITE_DE_BYTES = 5 * 1024 * 1024;

/** Uma linha do arquivo, já lida e validada. */
export interface Orcamento {
  /** Número da linha no arquivo, contando o cabeçalho como linha 1. */
  linha: number;
  data: Date;
  placa: string;
  valor: Centavos;
  status: Status;
  cliente?: string;
  telefone?: string;
  servico?: string;
  km?: number;
  /** RN-81: repetição de uma linha anterior. Fica sinalizada e fora do cálculo. */
  duplicada: boolean;
}

export type MotivoDeRejeicao = "data_invalida" | "placa_invalida" | "valor_invalido" | "status_desconhecido";

export interface LinhaRejeitada {
  linha: number;
  motivos: MotivoDeRejeicao[];
  /** Conteúdo original da linha, para a pessoa localizar o problema. */
  original: string[];
}

export type ResultadoDaImportacao =
  | {
      ok: true;
      aceitas: Orcamento[];
      rejeitadas: LinhaRejeitada[];
      /** Total de linhas de dados lidas (sem o cabeçalho). */
      totalDeLinhas: number;
      duplicadas: number;
    }
  | { ok: false; erro: "arquivo_vazio" }
  | { ok: false; erro: "colunas_faltando"; faltando: CampoObrigatorio[] }
  | { ok: false; erro: "limite_excedido" };

const celula = (linha: string[], posicao: number | undefined): string =>
  posicao === undefined ? "" : (linha[posicao] ?? "").trim();

/**
 * Lê o texto de um CSV e separa o que foi aceito do que foi rejeitado (RN-80).
 * Nunca altera dados em silêncio: toda linha rejeitada volta com o motivo.
 */
export function importarCsv(texto: string): ResultadoDaImportacao {
  const lido = Papa.parse<string[]>(texto, { skipEmptyLines: "greedy" });
  const [cabecalho, ...dados] = lido.data;

  if (!cabecalho || cabecalho.every((nome) => nome.trim() === "")) {
    return { ok: false, erro: "arquivo_vazio" };
  }

  const { indices, faltando } = mapearCabecalho(cabecalho);
  if (faltando.length > 0) {
    return { ok: false, erro: "colunas_faltando", faltando: [...faltando] };
  }
  if (dados.length > LIMITE_DE_LINHAS) {
    return { ok: false, erro: "limite_excedido" };
  }

  const aceitas: Orcamento[] = [];
  const rejeitadas: LinhaRejeitada[] = [];
  const vistas = new Set<string>();
  let duplicadas = 0;

  dados.forEach((original, i) => {
    const numeroDaLinha = i + 2;
    const data = lerData(celula(original, indices.data));
    const placa = normalizarPlaca(celula(original, indices.placa));
    const valor = lerValor(celula(original, indices.valor));
    const status = normalizarStatus(celula(original, indices.status));

    const motivos: MotivoDeRejeicao[] = [];
    if (!data) motivos.push("data_invalida");
    if (!placa) motivos.push("placa_invalida");
    if (valor === null) motivos.push("valor_invalido");
    if (!status) motivos.push("status_desconhecido");

    if (motivos.length > 0 || !data || !placa || valor === null || !status) {
      rejeitadas.push({ linha: numeroDaLinha, motivos, original });
      return;
    }

    const servico = celula(original, indices.servico);
    const chave = [placa, data.toISOString().slice(0, 10), valor, normalizar(servico), status].join("|");
    const duplicada = vistas.has(chave);
    vistas.add(chave);
    if (duplicada) duplicadas += 1;

    const cliente = celula(original, indices.cliente);
    const telefone = celula(original, indices.telefone);
    const km = lerKm(celula(original, indices.km));

    aceitas.push({
      linha: numeroDaLinha,
      data,
      placa,
      valor,
      status,
      ...(cliente && { cliente }),
      ...(telefone && { telefone }),
      ...(servico && { servico }),
      ...(km !== null && { km }),
      duplicada,
    });
  });

  return { ok: true, aceitas, rejeitadas, totalDeLinhas: dados.length, duplicadas };
}
