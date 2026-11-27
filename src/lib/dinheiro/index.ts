/**
 * Dinheiro da Girax.
 *
 * Regra RN-01 e ADR 0003: todo valor é um número inteiro de centavos.
 * Nunca use ponto flutuante para dinheiro. Toda conta passa por este módulo.
 *
 * Percentuais e margens usam "pontos-base": 100 pontos-base = 1%.
 * Ex.: 10% = 1000, 33,33% = 3333.
 */

/** Valor em centavos. Sempre um inteiro seguro. */
export type Centavos = number;

const PONTOS_BASE_100_PORCENTO = 10_000n;

/** Garante que o valor é um inteiro seguro. */
function validar(valor: number, nome = "valor"): Centavos {
  if (!Number.isSafeInteger(valor)) {
    throw new RangeError(`${nome} precisa ser um inteiro seguro de centavos, recebido: ${valor}`);
  }
  return valor;
}

/** Divide dois BigInt arredondando meio para longe do zero. */
function dividirArredondando(numerador: bigint, denominador: bigint): bigint {
  const negativo = numerador < 0n !== denominador < 0n;
  const n = numerador < 0n ? -numerador : numerador;
  const d = denominador < 0n ? -denominador : denominador;
  const resultado = (2n * n + d) / (2n * d);
  return negativo ? -resultado : resultado;
}

/** Converte BigInt para centavos, recusando o que não cabe em inteiro seguro. */
function paraCentavos(valor: bigint): Centavos {
  const numero = Number(valor);
  return validar(numero, "resultado");
}

/** Soma valores em centavos. */
export function somar(...valores: Centavos[]): Centavos {
  let total = 0;
  for (const valor of valores) {
    total = validar(total + validar(valor));
  }
  return total;
}

/** Subtrai `b` de `a`. */
export function subtrair(a: Centavos, b: Centavos): Centavos {
  return validar(validar(a) - validar(b));
}

/**
 * Aplica um percentual (em pontos-base) a um valor.
 * Arredonda meio para longe do zero.
 */
export function aplicarPercentual(valor: Centavos, pontosBase: number): Centavos {
  validar(valor);
  validar(pontosBase, "pontosBase");
  const produto = BigInt(valor) * BigInt(pontosBase);
  return paraCentavos(dividirArredondando(produto, PONTOS_BASE_100_PORCENTO));
}

/**
 * Margem de um serviço em pontos-base (RN-50):
 * (preço - custo) / preço.
 */
export function margemEmPontosBase(preco: Centavos, custo: Centavos): number {
  validar(preco, "preco");
  validar(custo, "custo");
  if (preco <= 0) {
    throw new RangeError("preco precisa ser maior que zero para calcular margem");
  }
  const lucro = BigInt(preco) - BigInt(custo);
  const margem = dividirArredondando(lucro * PONTOS_BASE_100_PORCENTO, BigInt(preco));
  return Number(margem);
}

/**
 * Lê um valor em reais escrito no padrão brasileiro e devolve centavos.
 * Aceita "R$ 1.234,56", "1234,56", "350" e "-10,00".
 * Ponto é separador de milhar e vírgula é separador decimal.
 */
export function deTexto(texto: string): Centavos {
  const limpo = texto.replace(/R\$/g, "").replace(/\s/g, "");
  const padrao = /^(-?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/;
  const partes = padrao.exec(limpo);
  if (!partes) {
    throw new RangeError(`valor monetário inválido: "${texto}"`);
  }
  const [, sinal, inteiros, decimais = ""] = partes;
  const reais = BigInt(inteiros.replace(/\./g, ""));
  const centavos = BigInt(decimais.padEnd(2, "0"));
  const total = reais * 100n + centavos;
  return paraCentavos(sinal === "-" ? -total : total);
}

/** Formata pontos-base como percentual para exibição: 7500 vira "75,0%". */
export function formatarPontosBase(pontosBase: number, idioma = "pt-BR"): string {
  validar(pontosBase, "pontosBase");
  return new Intl.NumberFormat(idioma, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(pontosBase / 10_000);
}

/**
 * Formata para exibição. Use só na borda da tela (ADR 0003).
 * A moeda e o idioma vêm da unidade; o padrão é BRL em português do Brasil.
 */
export function formatar(valor: Centavos, moeda = "BRL", idioma = "pt-BR"): string {
  validar(valor);
  return new Intl.NumberFormat(idioma, { style: "currency", currency: moeda }).format(valor / 100);
}
