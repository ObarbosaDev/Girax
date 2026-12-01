import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FichaDeVeiculo } from "@/components/girax/cartoes/ficha-de-veiculo";
import { Pagina } from "@/components/girax/pagina";
import { ProjecaoDoVeiculo } from "@/components/girax/projecao/projecao-do-veiculo";
import { obterBanco } from "@/db/app";
import { exigirContexto } from "@/lib/sessao";
import { buscarVeiculo } from "@/modules/veiculos/servico";
import { SERVICOS_COMUNS } from "@/modules/veiculos/servicos-comuns";

export const metadata: Metadata = { title: "Veículo | Girax" };

/** Página do veículo: a ficha e o desenho em 3D, que abre no tipo cadastrado e marca a peça do serviço escolhido. */
export default async function PaginaDoVeiculo({ params }: PageProps<"/app/veiculos/[id]">) {
  const { unidade } = await exigirContexto();
  const { id } = await params;
  const veiculo = await buscarVeiculo(obterBanco(), unidade.unidadeId, id);
  if (!veiculo) notFound();

  const titulo = [veiculo.marca, veiculo.modelo].filter(Boolean).join(" ") || veiculo.placa;

  return (
    <Pagina className="max-w-[1100px]">
      <header className="flex flex-col gap-1">
        <Link href="/app/veiculos" className="text-rotulo font-semibold text-acento-texto underline underline-offset-4">
          Todos os veículos
        </Link>
        <h1 className="font-display text-[44px] leading-[44px] font-extrabold text-tinta">{titulo}</h1>
        <p className="numeral text-tinta-fraca">{veiculo.placa}</p>
      </header>
      <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <FichaDeVeiculo v={{ ...veiculo, id: undefined }} />
        <ProjecaoDoVeiculo inicial={veiculo.carroceria ?? "hatch"} catalogo={SERVICOS_COMUNS} />
      </div>
    </Pagina>
  );
}
