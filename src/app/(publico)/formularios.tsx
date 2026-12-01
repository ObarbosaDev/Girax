"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Aviso } from "@/components/ui/alert";
import { BotaoDeEnvio } from "@/components/ui/botao-de-envio";
import { Cartao, TituloDoCartao } from "@/components/ui/card";
import { Campo } from "@/components/ui/field";
import { Icone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";
import type { EstadoDoFormulario } from "@/modules/acesso/formularios";
import { cadastrar, comecar, entrar } from "./acoes";

const ESTADO_INICIAL: EstadoDoFormulario = {};

function ErroGeral({ estado }: { estado: EstadoDoFormulario }) {
  return estado.mensagem ? (
    <Aviso tom="erro" titulo="Não foi possível continuar">
      {estado.mensagem}
    </Aviso>
  ) : null;
}

export function FormularioEntrar() {
  const [estado, acao] = useActionState(entrar, ESTADO_INICIAL);
  return (
    <Cartao destaque>
      <TituloDoCartao>
        <Icone nome="usuario" className="text-acento-texto" />
        Entrar
      </TituloDoCartao>
      <form action={acao} noValidate className="mt-3 flex flex-col gap-3">
        <ErroGeral estado={estado} />
        <Campo rotulo="E-mail" erro={estado.erros?.email}>
          {(p) => (
            <Entrada {...p} name="email" type="email" autoComplete="email" defaultValue={estado.valores?.email} required />
          )}
        </Campo>
        <Campo rotulo="Senha" erro={estado.erros?.senha}>
          {(p) => <Entrada {...p} name="senha" type="password" autoComplete="current-password" required />}
        </Campo>
        <BotaoDeEnvio textoEnviando="Entrando…" className="w-full">
          <Icone nome="painel" />
          Entrar no painel
        </BotaoDeEnvio>
      </form>
      <p className="mt-3 text-tinta-muda">
        Ainda não tem conta?{" "}
        <Link href="/cadastrar" className="text-acento-texto underline underline-offset-4">
          Criar conta
        </Link>
      </p>
    </Cartao>
  );
}

export function FormularioCadastrar() {
  const [estado, acao] = useActionState(cadastrar, ESTADO_INICIAL);
  return (
    <Cartao destaque>
      <TituloDoCartao>
        <Icone nome="usuario" className="text-acento-texto" />
        Criar conta
      </TituloDoCartao>
      <form action={acao} noValidate className="mt-3 flex flex-col gap-3">
        <ErroGeral estado={estado} />
        <Campo rotulo="Seu nome" erro={estado.erros?.nome}>
          {(p) => <Entrada {...p} name="nome" autoComplete="name" defaultValue={estado.valores?.nome} required />}
        </Campo>
        <Campo rotulo="E-mail" erro={estado.erros?.email}>
          {(p) => (
            <Entrada {...p} name="email" type="email" autoComplete="email" defaultValue={estado.valores?.email} required />
          )}
        </Campo>
        <Campo rotulo="Senha" dica="Pelo menos 10 caracteres." erro={estado.erros?.senha}>
          {(p) => <Entrada {...p} name="senha" type="password" autoComplete="new-password" required />}
        </Campo>
        <BotaoDeEnvio textoEnviando="Criando…" className="w-full">
          <Icone nome="check" />
          Criar minha conta
        </BotaoDeEnvio>
      </form>
      <p className="mt-3 text-tinta-muda">
        Já tem conta?{" "}
        <Link href="/entrar" className="text-acento-texto underline underline-offset-4">
          Entrar
        </Link>
      </p>
    </Cartao>
  );
}

export function FormularioComecar() {
  const [estado, acao] = useActionState(comecar, ESTADO_INICIAL);
  return (
    <Cartao destaque>
      <TituloDoCartao>
        <Icone nome="cofre" className="text-acento-texto" />
        Sua oficina
      </TituloDoCartao>
      <p className="mt-2 text-tinta-muda">
        Falta só isto. Você será o dono da unidade e poderá convidar sua equipe depois.
      </p>
      <form action={acao} noValidate className="mt-3 flex flex-col gap-3">
        <ErroGeral estado={estado} />
        <Campo rotulo="Nome da oficina ou do grupo" erro={estado.erros?.organizacao}>
          {(p) => <Entrada {...p} name="organizacao" defaultValue={estado.valores?.organizacao} required />}
        </Campo>
        <Campo rotulo="Nome desta unidade" dica="Por exemplo: Matriz." erro={estado.erros?.unidade}>
          {(p) => <Entrada {...p} name="unidade" defaultValue={estado.valores?.unidade} required />}
        </Campo>
        <BotaoDeEnvio textoEnviando="Abrindo…" className="w-full">
          <Icone nome="painel" />
          Abrir o painel da unidade
        </BotaoDeEnvio>
      </form>
    </Cartao>
  );
}
