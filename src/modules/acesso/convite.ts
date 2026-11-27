import { createHash, randomBytes } from "node:crypto";

/** RN-93: o convite expira em 7 dias. */
export const DIAS_DE_VALIDADE_DO_CONVITE = 7;

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Calcula o hash SHA-256 (hexadecimal) de um token. É o único valor gravado no banco. */
export function hashDoToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Gera um token novo, com 32 bytes aleatórios, e o hash dele.
 * O token vai no link do convite e é mostrado uma única vez. O banco guarda só o hash.
 */
export function gerarTokenConvite(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashDoToken(token) };
}

/** Data de expiração de um convite criado em `agora`. */
export function expiracaoDoConvite(agora: Date, dias: number = DIAS_DE_VALIDADE_DO_CONVITE): Date {
  if (!Number.isFinite(dias) || dias <= 0) {
    throw new RangeError(`validade do convite precisa ser um número positivo de dias, recebido: ${dias}`);
  }
  return new Date(agora.getTime() + dias * MS_POR_DIA);
}
