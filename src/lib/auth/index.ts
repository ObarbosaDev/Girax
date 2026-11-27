import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { criarBanco, type Banco } from "@/db";
import { contas, sessoes, usuarios, verificacoes } from "@/db/schema";
import { lerAmbiente } from "@/lib/env";

/** Senha mínima de 10 caracteres (ADR 0004). */
export const TAMANHO_MINIMO_SENHA = 10;

const SETE_DIAS = 60 * 60 * 24 * 7;
const UM_DIA = 60 * 60 * 24;

interface OpcoesAuth {
  db: Banco;
  segredo: string;
  urlBase: string;
  /** Liga a integração com os cookies do Next.js. Desligue fora do Next, como nos testes. */
  comNext?: boolean;
}

/**
 * Monta a autenticação sobre as tabelas da Girax (ADR 0004).
 * Recebe o banco e o segredo por parâmetro para poder ser testada sem o ambiente real.
 */
export function criarAuth({ db, segredo, urlBase, comNext = true }: OpcoesAuth) {
  return betterAuth({
    secret: segredo,
    baseURL: urlBase,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { usuarios, sessoes, contas, verificacoes },
    }),
    advanced: {
      // IDs em UUID, iguais aos das nossas tabelas.
      database: { generateId: "uuid" },
    },
    user: {
      modelName: "usuarios",
      fields: {
        name: "nome",
        emailVerified: "emailVerificado",
        image: "imagem",
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
      },
    },
    session: {
      modelName: "sessoes",
      expiresIn: SETE_DIAS,
      updateAge: UM_DIA,
      fields: {
        userId: "usuarioId",
        expiresAt: "expiraEm",
        ipAddress: "enderecoIp",
        userAgent: "agenteUsuario",
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
      },
    },
    account: {
      modelName: "contas",
      fields: {
        userId: "usuarioId",
        accountId: "idConta",
        providerId: "idProvedor",
        accessToken: "tokenAcesso",
        refreshToken: "tokenRenovacao",
        idToken: "tokenId",
        accessTokenExpiresAt: "tokenAcessoExpiraEm",
        refreshTokenExpiresAt: "tokenRenovacaoExpiraEm",
        scope: "escopo",
        password: "senha",
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
      },
    },
    verification: {
      modelName: "verificacoes",
      fields: {
        identifier: "identificador",
        value: "valor",
        expiresAt: "expiraEm",
        createdAt: "criadoEm",
        updatedAt: "atualizadoEm",
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: TAMANHO_MINIMO_SENHA,
      maxPasswordLength: 128,
      autoSignIn: true,
      // Ligar antes do primeiro cliente real, quando houver provedor de e-mail (ADR 0004).
      requireEmailVerification: false,
    },
    plugins: comNext ? [nextCookies()] : [],
  });
}

export type Auth = ReturnType<typeof criarAuth>;

let instancia: Auth | undefined;

/** Autenticação do aplicativo, criada na primeira chamada com o ambiente validado. */
export function getAuth(): Auth {
  if (!instancia) {
    const env = lerAmbiente();
    const { db } = criarBanco(env.DATABASE_URL);
    instancia = criarAuth({ db, segredo: env.BETTER_AUTH_SECRET, urlBase: env.BETTER_AUTH_URL });
  }
  return instancia;
}
