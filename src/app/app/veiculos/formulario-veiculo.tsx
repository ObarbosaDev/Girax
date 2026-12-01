"use client";

import { useActionState, useState } from "react";
import { Aviso } from "@/components/ui/alert";
import { BotaoDeEnvio } from "@/components/ui/botao-de-envio";
import { BotaoLink } from "@/components/ui/button";
import { AcoesDoCartao, Cartao, CorpoDoCartao, TituloDoCartao } from "@/components/ui/card";
import { Campo } from "@/components/ui/field";
import { Icone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";
import { Selecao } from "@/components/ui/select";
import { Placa } from "@/components/girax/placa";
import type { EstadoDoFormulario } from "@/modules/acesso/formularios";
import { CARROCERIAS, ROTULO_DA_CARROCERIA } from "@/modules/veiculos/carrocerias";
import { classificarPlaca } from "@/modules/veiculos/placa";
import { registrarVeiculoAcao } from "./acoes";

const ESTADO_INICIAL: EstadoDoFormulario = {};

/** O que dizer sobre a placa conforme ela é digitada. O quinto caractere decide o tipo. */
function legendaDaPlaca(valor: string): string {
  const { texto, tipo, valida } = classificarPlaca(valor);
  if (!texto) return "Digite a placa e o desenho aparece.";
  if (!tipo) return "Continue digitando. O padrão se decide no quinto caractere.";
  const nome = tipo === "mercosul" ? "Placa Mercosul" : "Placa prata, do padrão antigo";
  if (valida) return `${nome}.`;
  return texto.length < 7 ? `${nome}. Faltam caracteres.` : `${nome}. Há caracteres fora do lugar.`;
}

/** Formulário de registro de veículo, pensado para o celular: um campo por linha, alvos de 48 px. */
export function FormularioVeiculo() {
  const [estado, acao] = useActionState(registrarVeiculoAcao, ESTADO_INICIAL);
  const v = estado.valores;
  const e = estado.erros;
  const [placa, setPlaca] = useState(v?.placa ?? "");

  return (
    <form action={acao} noValidate>
      <Cartao destaque>
        <TituloDoCartao>
          <Icone nome="carro" className="text-acento-texto" />
          Dados do veículo
        </TituloDoCartao>
        <CorpoDoCartao className="flex flex-col gap-3">
          {estado.mensagem ? (
            <Aviso tom="erro" titulo="Não foi possível registrar">
              {estado.mensagem}
            </Aviso>
          ) : null}

          {/* A placa aparece desenhada pelo tipo enquanto se digita */}
          <div className="chanfro bg-superficie-2 px-2 py-3 [--chanfro:16px]" aria-live="polite">
            <Placa valor={placa} tamanho="lg" />
            <p className="mt-2 text-rotulo text-tinta-fraca">{legendaDaPlaca(placa)}</p>
          </div>

          <Campo rotulo="Placa" obrigatorio dica="Sete caracteres, com ou sem hífen." erro={e?.placa}>
            {(p) => (
              <Entrada
                {...p}
                name="placa"
                value={placa}
                onChange={(evento) => setPlaca(evento.target.value)}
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
            <Campo rotulo="Tipo do veículo" dica="Define o desenho 3D que mostra onde está o problema." erro={e?.carroceria}>
              {(p) => (
                <Selecao {...p} name="carroceria" defaultValue={v?.carroceria ?? ""}>
                  <option value="">Não informado</option>
                  {CARROCERIAS.map((c) => (
                    <option key={c} value={c}>
                      {ROTULO_DA_CARROCERIA[c]}
                    </option>
                  ))}
                </Selecao>
              )}
            </Campo>
          </div>

          <div className="border-t border-linha pt-3">
            <p className="flex items-center gap-1 font-semibold text-tinta">
              <Icone nome="whatsapp" className="text-acento-texto" />
              Cliente, se quiser
            </p>
            <p className="mt-[2px] text-tinta-fraca">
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
          <BotaoDeEnvio textoEnviando="Registrando…">
            Registrar veículo
          </BotaoDeEnvio>
          <BotaoLink href="/app/veiculos" variante="texto">
            Cancelar
          </BotaoLink>
        </AcoesDoCartao>
      </Cartao>
    </form>
  );
}
