import { deTexto, type Centavos } from "@/lib/dinheiro";
import { normalizar } from "./texto";

export type Status = "aprovado" | "recusado" | "pendente";

/** Lê uma data em `dd/mm/aaaa`, `d/m/aaaa`, `dd-mm-aaaa` ou `aaaa-mm-dd`. Devolve meia-noite UTC, ou `null`. */
export function lerData(texto: string): Date | null {
  const limpo = texto.trim().split(/[\sT]/)[0];
  const brasileira = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(limpo);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(limpo);

  let dia: number;
  let mes: number;
  let ano: number;
  if (brasileira) {
    [dia, mes, ano] = [Number(brasileira[1]), Number(brasileira[2]), Number(brasileira[3])];
  } else if (iso) {
    [ano, mes, dia] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  } else {
    return null;
  }

  if (ano < 1990 || ano > 2100) {
    return null;
  }
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  // Rejeita datas que não existem, como 31/02, que o JavaScript empurraria para março.
  const existe = data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;
  return existe ? data : null;
}

/** Normaliza a placa para 7 caracteres, em maiúsculas e sem hífen (RN-60). Devolve `null` se inválida. */
export function normalizarPlaca(texto: string): string | null {
  const placa = texto.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{7}$/.test(placa) ? placa : null;
}

/**
 * Lê um valor em reais e devolve centavos. Aceita o padrão brasileiro (`1.234,56`, `R$ 350,00`)
 * e o americano com ponto decimal (`350.00`). Valor zero, negativo ou ilegível devolve `null`.
 */
export function lerValor(texto: string): Centavos | null {
  const limpo = texto.replace(/R\$/gi, "").replace(/\s/g, "");
  let centavos: Centavos;
  try {
    centavos = deTexto(limpo);
  } catch {
    const americano = /^(\d+)\.(\d{1,2})$/.exec(limpo);
    if (!americano) {
      return null;
    }
    centavos = Number(americano[1]) * 100 + Number(americano[2].padEnd(2, "0"));
    if (!Number.isSafeInteger(centavos)) {
      return null;
    }
  }
  return centavos > 0 ? centavos : null;
}

const APROVADO = ["aprovado", "aprovada", "executado", "executada", "finalizado", "finalizada", "concluido", "concluida", "pago", "paga", "faturado", "faturada"];
const RECUSADO = ["recusado", "recusada", "reprovado", "reprovada", "negado", "negada", "cancelado", "cancelada", "nao aprovado", "nao aprovada"];
const PENDENTE = ["pendente", "aberto", "aberta", "em aberto", "aguardando", "aguardando aprovacao", "orcamento", "enviado", "enviada"];

/** Normaliza o status em três valores (RN-85). Um status desconhecido devolve `null`: nunca se presume. */
export function normalizarStatus(texto: string): Status | null {
  const status = normalizar(texto);
  if (APROVADO.includes(status)) return "aprovado";
  if (RECUSADO.includes(status)) return "recusado";
  if (PENDENTE.includes(status)) return "pendente";
  return null;
}

/** Lê a quilometragem. Devolve `null` se não for um número válido; é um campo opcional. */
export function lerKm(texto: string): number | null {
  const limpo = texto.replace(/\./g, "").replace(/\s/g, "").replace(/km/i, "");
  if (!/^\d+$/.test(limpo)) {
    return null;
  }
  const km = Number(limpo);
  return Number.isSafeInteger(km) ? km : null;
}

/** RN-22: um telefone é um canal de contato válido com 10 a 13 dígitos (DDD, e DDI opcional). */
export function telefoneValido(texto: string | undefined): boolean {
  const digitos = (texto ?? "").replace(/\D/g, "");
  return digitos.length >= 10 && digitos.length <= 13;
}
