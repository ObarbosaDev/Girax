import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/ui/alert";
import { Botao, BotaoLink } from "@/components/ui/button";
import { Icone } from "@/components/ui/icone";
import { Entrada } from "@/components/ui/input";
import { EstadoVazio } from "@/components/girax/estados";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { Placa } from "@/components/girax/placa";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { listarVeiculos, type VeiculoDaLista } from "@/modules/veiculos/servico";

export const metadata: Metadata = { title: "Veículos · Girax" };

const unico = (valor: string | string[] | undefined): string => (Array.isArray(valor) ? (valor[0] ?? "") : (valor ?? ""));
const descricao = (v: VeiculoDaLista) => [v.marca, v.modelo, v.ano].filter(Boolean).join(" ") || "Sem detalhes";
const km = (v: VeiculoDaLista) => (v.kmAtual === null ? null : `${v.kmAtual.toLocaleString("pt-BR")} km`);

export default async function PaginaDeVeiculos({ searchParams }: PageProps<"/app/veiculos">) {
  const { unidade } = await exigirContexto();
  const params = await searchParams;
  const busca = unico(params.q).slice(0, 80);
  // Só mostra o aviso para uma placa de verdade: nunca ecoa texto livre da URL.
  const registrado = /^[A-Z0-9]{7}$/.test(unico(params.registrado)) ? unico(params.registrado) : null;

  const veiculos = await listarVeiculos(obterBanco(), unidade.unidadeId, { busca });
  const podeRegistrar = podeExecutar(unidade.papel, "registrar_veiculo_diagnostico");

  return (
    <Pagina>
      <CabecalhoDaPagina
        rotulo={unidade.nome}
        titulo="Veículos"
        acao={
          podeRegistrar ? (
            <BotaoLink href="/app/veiculos/novo">
              <Icone nome="carro" />
              Registrar veículo
            </BotaoLink>
          ) : null
        }
      />

      {registrado ? (
        <Aviso tom="sucesso" titulo="Veículo registrado">
          A placa <span className="font-semibold text-tinta">{registrado}</span> já está na lista.
        </Aviso>
      ) : null}

      <form method="get" role="search" className="flex max-w-[640px] flex-wrap items-end gap-2">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="busca" className="mb-1 block text-rotulo font-semibold text-tinta">
            Buscar por placa ou cliente
          </label>
          <Entrada id="busca" name="q" type="search" defaultValue={busca} placeholder="ABC1D23 ou Maria" autoComplete="off" />
        </div>
        <Botao type="submit" variante="secundario">
          <Icone nome="busca" />
          Buscar
        </Botao>
        {busca ? (
          <Link href="/app/veiculos" className="flex h-6 items-center text-rotulo font-semibold text-acento-texto underline underline-offset-4">
            Limpar busca
          </Link>
        ) : null}
      </form>

      {veiculos.length === 0 ? (
        busca ? (
          <EstadoVazio
            icone="busca"
            titulo="Nenhum veículo encontrado"
            descricao={`Nada na unidade bate com “${busca}”. Confira a placa ou o nome, ou limpe a busca.`}
          />
        ) : (
          <EstadoVazio
            titulo="Nenhum veículo ainda"
            descricao="Os veículos registrados aparecem aqui, do mais recente ao mais antigo."
            acao={
              podeRegistrar ? (
                <BotaoLink href="/app/veiculos/novo">
                  <Icone nome="carro" />
                  Registrar o primeiro veículo
                </BotaoLink>
              ) : null
            }
          />
        )
      ) : (
        <section
          aria-label="Lista de veículos"
          className="rounded-lg border border-linha bg-superficie p-3 md:p-4"
        >
          <p className="mb-1 text-rotulo font-semibold text-tinta-muda">
            {veiculos.length} {veiculos.length === 1 ? "veículo" : "veículos"}
            {busca ? ` para “${busca}”` : ""}
          </p>
          <ul>
            {veiculos.map((v) => (
              <li
                key={v.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-linha px-1 py-2 first:border-t-0"
              >
                <Placa valor={v.placa} tamanho="md" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-tinta" title={descricao(v)}>
                    {descricao(v)}
                  </p>
                  <p className="flex items-center gap-1 text-rotulo text-tinta-fraca">
                    <Icone nome={v.clienteNome ? "usuario" : "alerta"} className="size-[14px] shrink-0" />
                    <span className="truncate" title={v.clienteNome ?? undefined}>
                      {v.clienteNome ?? "Sem cliente ligado"}
                    </span>
                    {v.clienteTelefone ? <span className="numeral shrink-0">· {v.clienteTelefone}</span> : null}
                  </p>
                </div>
                {km(v) ? (
                  <p className="numeral flex items-center gap-1 text-right text-tinta-muda">
                    <Icone nome="painel" className="size-[16px] text-tinta-fraca" />
                    {km(v)}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Pagina>
  );
}
