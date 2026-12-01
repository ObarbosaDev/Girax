import { z } from "zod";
// A normalização de placa e telefone é a mesma do diagnóstico (RN-60 e RN-22).
import { lerKm, normalizarPlaca, telefoneValido } from "@/modules/diagnostico/linha";
import { CARROCERIAS, type Carroceria } from "./carrocerias";

const ANO_MINIMO = 1950;
const KM_MAXIMO = 3_000_000;

/** Texto opcional: aparado, e vazio vira ausente. */
const textoOpcional = (limite: number) =>
  z
    .string()
    .trim()
    .max(limite, { error: `Use no máximo ${limite} caracteres.` })
    .optional()
    .transform((t) => (t ? t : undefined));

export interface DadosDoVeiculo {
  placa: string;
  marca?: string;
  modelo?: string;
  ano?: number;
  km?: number;
  carroceria?: Carroceria;
  clienteNome?: string;
  clienteTelefone?: string;
}

export type ResultadoDaValidacao =
  | { ok: true; dados: DadosDoVeiculo }
  | { ok: false; erros: Record<string, string> };

/**
 * Valida o que o mecânico digitou ao registrar um veículo. Regra pura: o ano atual entra por
 * parâmetro para o resultado não depender do relógio.
 */
export function validarVeiculo(bruto: Record<string, string>, anoAtual: number): ResultadoDaValidacao {
  const anoMaximo = anoAtual + 1;

  const esquema = z
    .object({
      placa: z
        .string()
        .refine((t) => normalizarPlaca(t) !== null, { error: "Placa inválida. Use sete caracteres, como ABC1D23." })
        .transform((t) => normalizarPlaca(t) as string),
      marca: textoOpcional(60),
      modelo: textoOpcional(60),
      ano: z
        .string()
        .trim()
        .optional()
        .transform((t) => (t ? t : undefined))
        .refine((t) => t === undefined || (/^\d{4}$/.test(t) && Number(t) >= ANO_MINIMO && Number(t) <= anoMaximo), {
          error: `Informe um ano entre ${ANO_MINIMO} e ${anoMaximo}.`,
        })
        .transform((t) => (t === undefined ? undefined : Number(t))),
      km: z
        .string()
        .trim()
        .optional()
        .transform((t) => (t ? t : undefined))
        .refine((t) => t === undefined || (lerKm(t) !== null && (lerKm(t) as number) <= KM_MAXIMO), {
          error: "Informe só números, como 132.420.",
        })
        .transform((t) => (t === undefined ? undefined : (lerKm(t) as number))),
      carroceria: z
        .string()
        .trim()
        .optional()
        .transform((t) => (t ? t : undefined))
        .refine((t) => t === undefined || (CARROCERIAS as readonly string[]).includes(t), { error: "Escolha um tipo da lista." })
        .transform((t) => t as Carroceria | undefined),
      clienteNome: textoOpcional(120),
      clienteTelefone: textoOpcional(30),
    })
    .superRefine((d, ctx) => {
      if (d.clienteTelefone && !d.clienteNome) {
        ctx.addIssue({ code: "custom", path: ["clienteNome"], message: "Informe o nome do cliente." });
      }
      if (d.clienteTelefone && !telefoneValido(d.clienteTelefone)) {
        ctx.addIssue({
          code: "custom",
          path: ["clienteTelefone"],
          message: "Telefone incompleto. Inclua o DDD, como (27) 99876-5432.",
        });
      }
    });

  const resultado = esquema.safeParse(bruto);
  if (!resultado.success) {
    const erros: Record<string, string> = {};
    for (const problema of resultado.error.issues) {
      const campo = String(problema.path[0] ?? "");
      if (campo && !(campo in erros)) erros[campo] = problema.message;
    }
    return { ok: false, erros };
  }

  // Só devolve os campos preenchidos, para o objeto ser fiel ao que a pessoa informou.
  const d = resultado.data;
  const dados: DadosDoVeiculo = { placa: d.placa };
  if (d.marca) dados.marca = d.marca;
  if (d.modelo) dados.modelo = d.modelo;
  if (d.ano !== undefined) dados.ano = d.ano;
  if (d.km !== undefined) dados.km = d.km;
  if (d.carroceria) dados.carroceria = d.carroceria;
  if (d.clienteNome) dados.clienteNome = d.clienteNome;
  if (d.clienteTelefone) dados.clienteTelefone = d.clienteTelefone;
  return { ok: true, dados };
}
