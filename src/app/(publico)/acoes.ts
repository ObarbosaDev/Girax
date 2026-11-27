"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { obterBanco } from "@/db/app";
import { getAuth } from "@/lib/auth";
import { exigirUsuario, guardarUnidadeAtiva } from "@/lib/sessao";
import {
  errosDoFormulario,
  esquemaCadastro,
  esquemaComecar,
  esquemaEntrar,
  type EstadoDoFormulario,
} from "@/modules/acesso/formularios";
import { cadastrarOrganizacao } from "@/modules/acesso/servico";

const texto = (dados: FormData, campo: string): string => String(dados.get(campo) ?? "");

export async function entrar(_anterior: EstadoDoFormulario, dados: FormData): Promise<EstadoDoFormulario> {
  const valores = { email: texto(dados, "email") };
  const entrada = esquemaEntrar.safeParse({ email: valores.email, senha: texto(dados, "senha") });
  if (!entrada.success) {
    return { erros: errosDoFormulario(entrada.error), valores };
  }

  try {
    await getAuth().api.signInEmail({
      body: { email: entrada.data.email, password: entrada.data.senha },
      headers: await headers(),
    });
  } catch {
    // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails têm conta.
    return { mensagem: "E-mail ou senha incorretos.", valores };
  }
  redirect("/app");
}

export async function cadastrar(_anterior: EstadoDoFormulario, dados: FormData): Promise<EstadoDoFormulario> {
  const valores = { nome: texto(dados, "nome"), email: texto(dados, "email") };
  const entrada = esquemaCadastro.safeParse({ ...valores, senha: texto(dados, "senha") });
  if (!entrada.success) {
    return { erros: errosDoFormulario(entrada.error), valores };
  }

  try {
    await getAuth().api.signUpEmail({
      body: { name: entrada.data.nome, email: entrada.data.email, password: entrada.data.senha },
      headers: await headers(),
    });
  } catch {
    return {
      mensagem: "Não foi possível criar a conta com esses dados. Se você já tem cadastro, entre.",
      valores,
    };
  }
  redirect("/comecar");
}

export async function comecar(_anterior: EstadoDoFormulario, dados: FormData): Promise<EstadoDoFormulario> {
  const usuario = await exigirUsuario();
  const valores = { organizacao: texto(dados, "organizacao"), unidade: texto(dados, "unidade") };
  const entrada = esquemaComecar.safeParse(valores);
  if (!entrada.success) {
    return { erros: errosDoFormulario(entrada.error), valores };
  }

  const unidadeId = await cadastrarOrganizacao(obterBanco(), usuario.id, entrada.data);
  await guardarUnidadeAtiva(unidadeId);
  redirect("/app");
}
