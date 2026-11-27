import { z } from "zod";

const urlPostgres = z.url({ protocol: /^postgres(ql)?$/ });

const esquema = z.object({
  /** Conexão do aplicativo. Usa o papel limitado, que obedece ao RLS. */
  DATABASE_URL: urlPostgres,
  /** Conexão das migrações. Usa o dono do banco e só é necessária ao migrar. */
  DATABASE_MIGRATION_URL: urlPostgres.optional(),
  /** Segredo que assina as sessões. Mínimo de 32 caracteres, aleatório e único por ambiente. */
  BETTER_AUTH_SECRET: z.string().min(32),
  /** Endereço público do aplicativo, usado nos cookies e links de convite. */
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
});

export type Ambiente = z.infer<typeof esquema>;

/**
 * Lê e valida as variáveis de ambiente.
 * Falha com uma mensagem clara quando algo está faltando ou inválido.
 * A mensagem cita só o nome das variáveis, nunca os valores, para não vazar segredos.
 */
export function lerAmbiente(fonte: Record<string, string | undefined> = process.env): Ambiente {
  const resultado = esquema.safeParse(fonte);
  if (resultado.success) {
    return resultado.data;
  }
  const variaveis = [...new Set(resultado.error.issues.map((problema) => String(problema.path[0])))];
  throw new Error(
    `Configuração de ambiente inválida. Verifique: ${variaveis.join(", ")}. ` +
      "Use .env.example como modelo.",
  );
}
