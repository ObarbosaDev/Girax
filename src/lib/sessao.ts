import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { obterBanco } from "@/db/app";
import { getAuth } from "@/lib/auth";
import { extrairCookie } from "@/lib/cookies";
import type { Papel } from "@/modules/acesso/permissoes";
import { unidadesDoUsuario } from "@/modules/acesso/servico";

/** Cookie com a última unidade escolhida. É só uma preferência: o servidor sempre confere o vínculo (RN-94). */
export const COOKIE_DA_UNIDADE = "girax_unidade";

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
}

export interface UnidadeDoUsuario {
  unidadeId: string;
  nome: string;
  papel: Papel;
}

export interface ContextoDoApp {
  usuario: UsuarioLogado;
  unidades: UnidadeDoUsuario[];
  /** A unidade em que o usuário está agindo agora, sempre conferida no banco. */
  unidade: UnidadeDoUsuario;
}

/**
 * Guarda a unidade escolhida como preferência. Só grava o cookie: quem chama deve ter conferido
 * o vínculo, e o servidor confere de novo em toda requisição (RN-94). Não é uma ação do servidor.
 */
export async function guardarUnidadeAtiva(unidadeId: string): Promise<void> {
  (await cookies()).set(COOKIE_DA_UNIDADE, unidadeId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

/** Usuário da sessão atual, ou `null`. Lê cookies, então só funciona atrás de um <Suspense> ou em ações. */
export async function obterUsuario(): Promise<UsuarioLogado | null> {
  const sessao = await getAuth().api.getSession({ headers: await headers() });
  return sessao ? { id: sessao.user.id, nome: sessao.user.name, email: sessao.user.email } : null;
}

/** Exige login. Sem sessão, manda para a tela de entrada. */
export async function exigirUsuario(): Promise<UsuarioLogado> {
  const usuario = await obterUsuario();
  if (!usuario) {
    redirect("/entrar");
  }
  return usuario;
}

/**
 * Exige login e uma unidade (RN-94). A unidade vem do cookie de preferência, mas só vale se o
 * usuário for membro dela. Sem nenhuma unidade, manda terminar o cadastro.
 * Use em toda página e em TODA ação: proteger só o layout não protege as ações.
 */
export async function exigirContexto(): Promise<ContextoDoApp> {
  const usuario = await exigirUsuario();
  const unidades = await unidadesDoUsuario(obterBanco(), usuario.id);
  if (unidades.length === 0) {
    redirect("/comecar");
  }
  // Lê o cabeçalho em vez de cookies(): ver src/lib/cookies.ts.
  const preferida = extrairCookie((await headers()).get("cookie"), COOKIE_DA_UNIDADE);
  const unidade = unidades.find((u) => u.unidadeId === preferida) ?? unidades[0];
  return { usuario, unidades, unidade };
}
