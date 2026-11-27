"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { obterBanco } from "@/db/app";
import { getAuth } from "@/lib/auth";
import { exigirUsuario, guardarUnidadeAtiva } from "@/lib/sessao";
import { papelNaUnidade } from "@/modules/acesso/servico";

export async function sair(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/entrar");
}

/** Troca a unidade ativa. Só vale se o usuário for membro dela: um id inventado é ignorado. */
export async function trocarUnidade(dados: FormData): Promise<void> {
  const usuario = await exigirUsuario();
  const unidadeId = z.uuid().safeParse(String(dados.get("unidade") ?? ""));
  if (!unidadeId.success) return;

  if (await papelNaUnidade(obterBanco(), usuario.id, unidadeId.data)) {
    await guardarUnidadeAtiva(unidadeId.data);
    revalidatePath("/app", "layout");
  }
}
