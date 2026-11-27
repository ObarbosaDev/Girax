/**
 * Utilitários de texto do diagnóstico. Regra pura, roda no navegador (RN-83).
 */

/** Minúsculas, sem acentos, só letras, números e espaços simples. Usada para comparar cabeçalhos e status. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Converte os bytes de um arquivo em texto.
 * Tenta UTF-8 e, se o arquivo não for UTF-8 válido, usa Windows-1252, que é o padrão
 * do Excel no Brasil. Remove o BOM do início.
 */
export function decodificarArquivo(bytes: ArrayBuffer | Uint8Array): string {
  const dados = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(dados);
  } catch {
    texto = new TextDecoder("windows-1252").decode(dados);
  }
  return texto.replace(/^﻿/, "");
}
