/**
 * Placas brasileiras (RN-60).
 *
 * Há dois formatos em circulação:
 *  - antigo (a placa "prata", ou cinza): três letras e quatro números, como ABC-1234;
 *  - Mercosul: três letras, número, letra, dois números, como ABC1D23.
 *
 * O quinto caractere separa os dois: número é antiga, letra é Mercosul. É por isso que a tela
 * consegue trocar o desenho da placa enquanto a pessoa digita.
 */

export type TipoDePlaca = "antiga" | "mercosul";

export interface PlacaClassificada {
  /** Letras e números em maiúsculas, no máximo sete. */
  texto: string;
  /** `null` enquanto ainda não há cinco caracteres para decidir. */
  tipo: TipoDePlaca | null;
  /** Sete caracteres que seguem exatamente um dos dois formatos. */
  valida: boolean;
}

const ANTIGA = /^[A-Z]{3}\d{4}$/;
const MERCOSUL = /^[A-Z]{3}\d[A-Z]\d{2}$/;

/** Normaliza o que foi digitado e descobre o tipo da placa. Serve para qualquer etapa da digitação. */
export function classificarPlaca(entrada: string): PlacaClassificada {
  const texto = entrada.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);

  let tipo: TipoDePlaca | null = null;
  if (texto.length >= 5) {
    tipo = /\d/.test(texto[4]) ? "antiga" : "mercosul";
  }

  const valida = texto.length === 7 && (tipo === "antiga" ? ANTIGA.test(texto) : MERCOSUL.test(texto));
  return { texto, tipo, valida };
}

/** Texto como aparece na placa: a antiga leva hífen depois das três letras. */
export function formatarPlaca(texto: string, tipo: TipoDePlaca | null): string {
  if (tipo === "antiga" && texto.length > 3) {
    return `${texto.slice(0, 3)}-${texto.slice(3)}`;
  }
  return texto;
}
