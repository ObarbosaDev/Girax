import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/ui/alert";
import { Botao, BotaoLink } from "@/components/ui/button";
import { Entrada } from "@/components/ui/input";
import { EstadoVazio } from "@/components/girax/estados";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { FichaDeVeiculo } from "@/components/girax/cartoes/ficha-de-veiculo";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { listarVeiculos } from "@/modules/veiculos/servico";

export const metadata: Metadata = { title: "Veículos | Girax" };

const unico = (valor: string | string[] | undefined): string => (Array.isArray(valor) ? (valor[0] ?? "") : (valor ?? ""));

export default async function PaginaDeVeiculos({ searchParams }: PageProps<"/app/veiculos">) {
  const { unidade } = await exigirContexto();
  const params = await searchParams;
  const busca = unico(params.q).slice(0, 80);
  // Só mostra o aviso para uma placa de verdade: nunca ecoa texto livre da URL.
  const registrado = /^[A-Z0-9]{7}$/.test(unico(params.registrado)) ? unico(params.registrado) : null;

  const veiculos = await listarVeiculos(obterBanco(), unidade.unidadeId, { busca });
  const podeRegistrar = podeExecutar(unidade.papel, "registrar_veiculo_diagnostico");

  return (
    <Pagina className="max-w-[1440px]">
      <CabecalhoDaPagina
        rotulo={unidade.nome}
        titulo="Veículos"
        acao={
          podeRegistrar ? (
            <BotaoLink href="/app/veiculos/novo">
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
                  Registrar o primeiro veículo
                </BotaoLink>
              ) : null
            }
          />
        )
      ) : (
        <section aria-label="Lista de veículos" className="flex flex-col gap-2">
          <p className="border-b-[3px] border-tinta pb-1 font-display text-[28px] leading-[30px] font-extrabold text-tinta">
            <span className="numeral text-acento-texto">{String(veiculos.length).padStart(2, "0")}</span>{" "}
            {veiculos.length === 1 ? "veículo" : "veículos"}
            {busca ? ` para “${busca}”` : ""}
          </p>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {veiculos.map((v) => (
              <li key={v.id}>
                <FichaDeVeiculo v={v} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Pagina>
  );
}
