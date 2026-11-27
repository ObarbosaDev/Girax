import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/ui/alert";
import { Botao, BotaoLink } from "@/components/ui/button";
import { Entrada } from "@/components/ui/input";
import {
  CabecalhoDaTabela,
  CelulaDaTabela,
  CorpoDaTabela,
  LinhaDaTabela,
  Tabela,
  TituloDeColuna,
} from "@/components/ui/table";
import { EstadoVazio } from "@/components/girax/estados";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { listarVeiculos, type VeiculoDaLista } from "@/modules/veiculos/servico";

export const metadata: Metadata = { title: "Veículos · Girax" };

const unico = (valor: string | string[] | undefined): string => (Array.isArray(valor) ? (valor[0] ?? "") : (valor ?? ""));
const descricao = (v: VeiculoDaLista) => [v.marca, v.modelo, v.ano].filter(Boolean).join(" ") || "Sem detalhes";
const km = (v: VeiculoDaLista) => (v.kmAtual === null ? "·" : `${v.kmAtual.toLocaleString("pt-BR")} km`);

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
        acao={podeRegistrar ? <BotaoLink href="/app/veiculos/novo">Registrar veículo</BotaoLink> : null}
      />

      {registrado ? (
        <Aviso tom="sucesso" titulo="Veículo registrado">
          A placa <span className="rotulo text-tinta">{registrado}</span> já está na lista.
        </Aviso>
      ) : null}

      <form method="get" role="search" className="flex max-w-[640px] flex-wrap items-end gap-2">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="busca" className="rotulo mb-1 block text-tinta">
            Buscar por placa ou cliente
          </label>
          <Entrada id="busca" name="q" type="search" defaultValue={busca} placeholder="ABC1D23 ou Maria" autoComplete="off" />
        </div>
        <Botao type="submit" variante="secundario">
          Buscar
        </Botao>
        {busca ? (
          <Link href="/app/veiculos" className="rotulo flex h-6 items-center text-acento-texto underline underline-offset-4">
            Limpar busca
          </Link>
        ) : null}
      </form>

      {veiculos.length === 0 ? (
        busca ? (
          <EstadoVazio
            titulo="Nenhum veículo encontrado"
            descricao={`Nada na unidade bate com “${busca}”. Confira a placa ou o nome, ou limpe a busca.`}
          />
        ) : (
          <EstadoVazio
            titulo="Nenhum veículo ainda"
            descricao="Os veículos registrados aparecem aqui, do mais recente ao mais antigo."
            acao={podeRegistrar ? <BotaoLink href="/app/veiculos/novo">Registrar o primeiro veículo</BotaoLink> : null}
          />
        )
      ) : (
        <section aria-label="Lista de veículos">
          <p className="rotulo mb-1 text-tinta-muda">
            {veiculos.length} {veiculos.length === 1 ? "veículo" : "veículos"}
            {busca ? ` para “${busca}”` : ""}
          </p>

          {/* Computador e tablet */}
          <Tabela className="hidden md:table">
            <caption className="sr-only">Veículos da unidade</caption>
            <CabecalhoDaTabela>
              <LinhaDaTabela>
                <TituloDeColuna>Placa</TituloDeColuna>
                <TituloDeColuna>Veículo</TituloDeColuna>
                <TituloDeColuna>Cliente</TituloDeColuna>
                <TituloDeColuna numerica>Quilometragem</TituloDeColuna>
              </LinhaDaTabela>
            </CabecalhoDaTabela>
            <CorpoDaTabela>
              {veiculos.map((v) => (
                <LinhaDaTabela key={v.id}>
                  <CelulaDaTabela className="rotulo text-tinta">{v.placa}</CelulaDaTabela>
                  <CelulaDaTabela className="max-w-[24ch]">
                    <span className="block truncate" title={descricao(v)}>
                      {descricao(v)}
                    </span>
                  </CelulaDaTabela>
                  <CelulaDaTabela className="max-w-[28ch]">
                    <span className="block truncate" title={v.clienteNome ?? undefined}>
                      {v.clienteNome ?? <span className="text-tinta-fraca">Sem cliente</span>}
                    </span>
                    {v.clienteTelefone ? <span className="numeral block text-tinta-muda">{v.clienteTelefone}</span> : null}
                  </CelulaDaTabela>
                  <CelulaDaTabela numerica className="text-tinta-muda">
                    {km(v)}
                  </CelulaDaTabela>
                </LinhaDaTabela>
              ))}
            </CorpoDaTabela>
          </Tabela>

          {/* Celular */}
          <ul className="md:hidden">
            {veiculos.map((v) => (
              <li key={v.id} className="border-b border-linha py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="rotulo text-tinta">{v.placa}</span>
                  <span className="numeral text-tinta-muda">{km(v)}</span>
                </div>
                <p className="truncate" title={descricao(v)}>
                  {descricao(v)}
                </p>
                <p className="truncate text-tinta-muda" title={v.clienteNome ?? undefined}>
                  {v.clienteNome ?? "Sem cliente"}
                  {v.clienteTelefone ? ` · ${v.clienteTelefone}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Pagina>
  );
}
