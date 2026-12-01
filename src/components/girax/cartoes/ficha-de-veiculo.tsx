import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { Placa } from "@/components/girax/placa";
import { ROTULO_DA_CARROCERIA, type Carroceria } from "@/modules/veiculos/carrocerias";

export interface DadosDaFicha {
  id?: string;
  placa: string;
  marca: string | null;
  modelo: string | null;
  ano: number | null;
  kmAtual: number | null;
  carroceria?: Carroceria | null;
  clienteNome: string | null;
  clienteTelefone: string | null;
}

const linha = "flex items-baseline gap-1 border-b border-dotted border-linha-controle py-[7px]";

/** Hodômetro de seis dígitos: cada algarismo numa janela escura, os zeros à esquerda apagados. */
function Hodometro({ km }: { km: number }) {
  const texto = String(Math.min(km, 999_999)).padStart(6, "0");
  const primeiro = texto.search(/[1-9]/);
  return (
    <div className="flex gap-[3px]" role="img" aria-label={`${km.toLocaleString("pt-BR")} quilômetros`}>
      {[...texto].map((d, i) => (
        <span
          key={i}
          className={`numeral grid h-[36px] w-[26px] place-items-center bg-[#0b0c0f] font-display text-[26px] font-extrabold ${
            primeiro !== -1 && i >= primeiro ? "text-acento" : "text-[#3a4048]"
          }`}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

/**
 * Ficha do veículo: faixa preta, placa desenhada pelo tipo, marca e modelo em tipo grande, hodômetro, linhas
 * pontilhadas do cliente e uma tira de situação. Sem cliente ligado, a tira avisa e pede o vínculo.
 */
export function FichaDeVeiculo({ v }: { v: DadosDaFicha }) {
  const titulo = [v.marca, v.modelo].filter(Boolean).join(" ") || "Sem detalhes";
  return (
    <article className="painel flex h-full flex-col bg-superficie [--chanfro:26px]">
      <div className="flex items-center justify-between bg-tinta px-2 py-[10px] text-fundo">
        <span className="font-display text-[20px] leading-[22px] font-extrabold tracking-[0.06em]">FICHA DO VEÍCULO</span>
        <Icone nome="carro-lado" className="size-[24px]" />
      </div>

      <div className="flex flex-1 flex-col px-2 pt-2">
        <Placa valor={v.placa} tamanho="md" />
        <p className="mt-2 truncate font-display text-[30px] leading-[32px] font-extrabold text-tinta" title={titulo}>
          {titulo}
        </p>
        <p className="numeral text-rotulo text-tinta-fraca">{v.ano ? `Ano ${v.ano}` : "Ano não informado"}</p>

        <div className="mt-2">
          <p className="mb-[4px] text-rotulo font-semibold text-tinta-fraca">Quilometragem</p>
          {v.kmAtual === null ? <p className="text-tinta-muda">Sem leitura registrada</p> : <Hodometro km={v.kmAtual} />}
        </div>

        <dl className="mt-2 mb-2 text-rotulo">
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Tipo</dt>
            <dd className="min-w-0 truncate font-semibold text-tinta">{v.carroceria ? ROTULO_DA_CARROCERIA[v.carroceria] : "Não informado"}</dd>
          </div>
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Cliente</dt>
            <dd className="min-w-0 truncate font-semibold text-tinta" title={v.clienteNome ?? undefined}>
              {v.clienteNome ?? "Sem cliente ligado"}
            </dd>
          </div>
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Contato</dt>
            <dd className="numeral min-w-0 truncate font-semibold text-tinta">{v.clienteTelefone ?? "Sem telefone"}</dd>
          </div>
        </dl>
      </div>

      <div className="flex items-center gap-1 border-t-[3px] border-dashed border-linha-controle px-2 py-[10px] text-rotulo font-semibold text-tinta-muda">
        <Icone nome={v.clienteNome ? "check" : "alerta"} className="size-[18px] text-acento-texto" />
        <span className="min-w-0 flex-1">{v.clienteNome ? "Pronto para orçamento e lembrete" : "Ligue a um cliente para poder chamar"}</span>
        {v.id ? (
          <Link href={`/app/veiculos/${v.id}`} className="shrink-0 font-semibold text-tinta underline decoration-acento decoration-[3px] underline-offset-4 hover:text-acento-texto">
            Ver em 3D
          </Link>
        ) : null}
      </div>
    </article>
  );
}
