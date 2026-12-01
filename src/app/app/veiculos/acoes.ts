"use server";

import { redirect } from "next/navigation";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import type { EstadoDoFormulario } from "@/modules/acesso/formularios";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { ErroVeiculo, registrarVeiculo } from "@/modules/veiculos/servico";
import { validarVeiculo } from "@/modules/veiculos/validacao";

const CAMPOS = ["placa", "marca", "modelo", "ano", "km", "carroceria", "clienteNome", "clienteTelefone"] as const;

/**
 * Registra um veículo na unidade ativa. Refaz o login, o vínculo e a permissão aqui dentro: uma ação
 * pode ser chamada de fora da tela, então proteger só a página não basta (RN-94 e RN-95).
 */
export async function registrarVeiculoAcao(
  _anterior: EstadoDoFormulario,
  dados: FormData,
): Promise<EstadoDoFormulario> {
  const { unidade } = await exigirContexto();
  if (!podeExecutar(unidade.papel, "registrar_veiculo_diagnostico")) {
    return { mensagem: "Seu papel nesta unidade não permite registrar veículos." };
  }

  const bruto = Object.fromEntries(CAMPOS.map((campo) => [campo, String(dados.get(campo) ?? "")]));
  const validacao = validarVeiculo(bruto, new Date().getFullYear());
  if (!validacao.ok) {
    return { erros: validacao.erros, valores: bruto };
  }

  let placa: string;
  try {
    ({ placa } = await registrarVeiculo(obterBanco(), unidade.unidadeId, validacao.dados));
  } catch (erro) {
    if (erro instanceof ErroVeiculo) {
      return { erros: { placa: "Esse veículo já está cadastrado nesta unidade." }, valores: bruto };
    }
    throw erro;
  }
  redirect(`/app/veiculos?registrado=${placa}`);
}
