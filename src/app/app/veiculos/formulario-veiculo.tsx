"use client";

import { useActionState } from "react";
import { Aviso } from "@/components/ui/alert";
import { BotaoDeEnvio } from "@/components/ui/botao-de-envio";
import { BotaoLink } from "@/components/ui/button";
import { AcoesDoCartao, Cartao, CorpoDoCartao, TituloDoCartao } from "@/components/ui/card";
import { Campo } from "@/components/ui/field";
import { Entrada } from "@/components/ui/input";
import type { EstadoDoFormulario } from "@/modules/acesso/formularios";
import { registrarVeiculoAcao } from "./acoes";

const ESTADO_INICIAL: EstadoDoFormulario = {};

/** Formulário de registro de veículo, pensado para o celular: um campo por linha, alvos de 48 px. */
export function FormularioVeiculo() {
  const [estado, acao] = useActionState(registrarVeiculoAcao, ESTADO_INICIAL);
  const v = estado.valores;
  const e = estado.erros;

  return (
    <form action={acao} noValidate>
      <Cartao destaque>
        <TituloDoCartao>Dados do veículo</TituloDoCartao>
        <CorpoDoCartao className="flex flex-col gap-3">
          {estado.mensagem ? (
            <Aviso tom="erro" titulo="Não foi possível registrar">
              {estado.mensagem}
            </Aviso>
          ) : null}

          <Campo rotulo="Placa" obrigatorio dica="Sete caracteres, com ou sem hífen." erro={e?.placa}>
            {(p) => (
              <Entrada
                {...p}
                name="placa"
                defaultValue={v?.placa}
                placeholder="ABC1D23"
                autoCapitalize="characters"
                autoComplete="off"
                autoFocus
                maxLength={8}
                className="uppercase"
              />
            )}
          </Campo>

          <div className="grid gap-3 md:grid-cols-2">
            <Campo rotulo="Marca" erro={e?.marca}>
              {(p) => <Entrada {...p} name="marca" defaultValue={v?.marca} placeholder="Honda" />}
            </Campo>
            <Campo rotulo="Modelo" erro={e?.modelo}>
              {(p) => <Entrada {...p} name="modelo" defaultValue={v?.modelo} placeholder="Civic EXL" />}
            </Campo>
            <Campo rotulo="Ano" erro={e?.ano}>
              {(p) => (
                <Entrada {...p} name="ano" defaultValue={v?.ano} inputMode="numeric" placeholder="2021" maxLength={4} />
              )}
            </Campo>
            <Campo rotulo="Quilometragem" erro={e?.km}>
              {(p) => <Entrada {...p} name="km" defaultValue={v?.km} inputMode="numeric" placeholder="132.420" />}
            </Campo>
          </div>

          <div className="border-t border-linha pt-3">
            <p className="rotulo text-tinta-muda">Cliente · opcional</p>
            <p className="mt-1 text-tinta-muda">
              Com o telefone, o cliente entra na fila para receber o orçamento e os lembretes.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Campo rotulo="Nome do cliente" erro={e?.clienteNome}>
              {(p) => <Entrada {...p} name="clienteNome" defaultValue={v?.clienteNome} autoComplete="off" />}
            </Campo>
            <Campo rotulo="Telefone" erro={e?.clienteTelefone}>
              {(p) => (
                <Entrada
                  {...p}
                  name="clienteTelefone"
                  type="tel"
                  inputMode="tel"
                  defaultValue={v?.clienteTelefone}
                  placeholder="(27) 99876-5432"
                  autoComplete="off"
                />
              )}
            </Campo>
          </div>
        </CorpoDoCartao>

        <AcoesDoCartao>
          <BotaoDeEnvio textoEnviando="Registrando…">Registrar veículo</BotaoDeEnvio>
          <BotaoLink href="/app/veiculos" variante="texto">
            Cancelar
          </BotaoLink>
        </AcoesDoCartao>
      </Cartao>
    </form>
  );
}
