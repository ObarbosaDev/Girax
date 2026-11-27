import { z } from "zod";

/** Senha mínima (ADR 0004). Deve acompanhar `TAMANHO_MINIMO_SENHA` da autenticação. */
const SENHA_MINIMA = 10;
const SENHA_MAXIMA = 128;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Informe um e-mail válido." }));

const nome = (rotulo: string) =>
  z
    .string()
    .trim()
    .min(2, { error: `Informe ${rotulo}.` })
    .max(120, { error: "Use no máximo 120 caracteres." });

export const esquemaEntrar = z.object({
  email,
  senha: z.string().min(1, { error: "Informe a senha." }),
});

export const esquemaCadastro = z.object({
  nome: nome("o seu nome"),
  email,
  senha: z
    .string()
    .min(SENHA_MINIMA, { error: `A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.` })
    .max(SENHA_MAXIMA, { error: `A senha pode ter no máximo ${SENHA_MAXIMA} caracteres.` }),
});

export const esquemaComecar = z.object({
  organizacao: nome("o nome da oficina ou do grupo"),
  unidade: nome("o nome da unidade"),
});

/** Estado devolvido por uma ação de formulário. Nunca carrega senha. */
export interface EstadoDoFormulario {
  /** Mensagem por campo. */
  erros?: Record<string, string>;
  /** Mensagem geral, quando o problema não é de um campo. */
  mensagem?: string;
  /** Valores a repor no formulário depois de um erro. */
  valores?: Record<string, string>;
}

/** Reduz os problemas do Zod a uma mensagem por campo: a primeira de cada um. */
export function errosDoFormulario(erro: z.ZodError): Record<string, string> {
  const resultado: Record<string, string> = {};
  for (const problema of erro.issues) {
    const campo = String(problema.path[0] ?? "");
    if (campo && !(campo in resultado)) {
      resultado[campo] = problema.message;
    }
  }
  return resultado;
}
