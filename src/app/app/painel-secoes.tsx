import Link from "next/link";
import type { ReactNode } from "react";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { iconeDoServico } from "@/modules/veiculos/icone-do-servico";
import type { Movimentacao, TipoDeMovimentacao } from "@/modules/painel/desempenho";

/** Título de uma seção: número da seção em dourado, título à esquerda e um atalho opcional à direita. */
export function Secao({
  titulo,
  atalho,
  children,
  id,
  numero,
}: {
  titulo: string;
  atalho?: { href: string; texto: string };
  children: ReactNode;
  id: string;
  numero: string;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-2 border-b-[3px] border-tinta pb-1">
        <h2 id={id} className="flex items-baseline gap-2 font-display text-[36px] leading-[36px] font-extrabold text-tinta">
          <span className="text-acento-texto">{numero}</span>
          {titulo}
        </h2>
        {atalho ? (
          <Link href={atalho.href} className="shrink-0 font-semibold text-tinta underline decoration-acento decoration-[3px] underline-offset-4 hover:text-acento-texto">
            {atalho.texto}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Prateleira: fileira de cartões que rola de lado, com os cartões se encaixando ao parar. */
export function Prateleira({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <ul
      aria-label={rotulo}
      className="-mx-2 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-2 pt-1 pb-3 md:-mx-4 md:px-4 lg:mx-0 lg:px-0"
    >
      {children}
    </ul>
  );
}

/** Barra em blocos: 24 quadrados, os primeiros em dourado. Parece o marcador de um painel, não uma barra de progresso. */
function BarraEmBlocos({ proporcao }: { proporcao: number }) {
  const cheios = Math.max(1, Math.round(proporcao * 24));
  return (
    <div className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <span key={i} className={`h-[14px] flex-1 ${i < cheios ? "bg-acento" : "bg-superficie-3"}`} />
      ))}
    </div>
  );
}

/** Linha de ranking: posição em número grande, o serviço com o ícone da peça, a barra em blocos e o valor. */
export function LinhaDeServico({
  servico,
  valor,
  maximo,
  posicao,
  participacao,
}: {
  servico: string;
  valor: number;
  maximo: number;
  posicao: number;
  participacao: string;
}) {
  return (
    <li className="grid grid-cols-[48px_1fr_auto] items-center gap-2 border-b border-dotted border-linha-controle pb-2 last:border-b-0 last:pb-0">
      <span className="numeral font-display text-[44px] leading-[44px] font-extrabold text-tinta">{String(posicao + 1).padStart(2, "0")}</span>
      <div className="min-w-0">
        <p className="flex items-center gap-1 font-semibold text-tinta">
          <Icone nome={iconeDoServico(servico)} className="size-[20px] shrink-0 text-acento-texto" />
          <span className="truncate">{servico}</span>
        </p>
        <div className="mt-1">
          <BarraEmBlocos proporcao={maximo === 0 ? 0 : valor / maximo} />
        </div>
      </div>
      <div className="text-right">
        <Dinheiro centavos={valor} className="block font-display text-[24px] leading-[24px] font-extrabold text-tinta" />
        <span className="text-rotulo font-normal text-tinta-fraca">{participacao} do mês</span>
      </div>
    </li>
  );
}

const MOVIMENTO: Record<TipoDeMovimentacao, { icone: NomeDeIcone; texto: string }> = {
  recebido: { icone: "cifrao", texto: "Recebido" },
  aprovado: { icone: "check", texto: "Orçamento aprovado" },
  entrada: { icone: "carro", texto: "Entrou no pátio" },
  pronto: { icone: "chave", texto: "Pronto para entrega" },
};

/** Linha da fita de movimento: hora na calha, marca da linha do tempo, descrição e valor. */
export function LinhaDeMovimento({ m, ultima }: { m: Movimentacao; ultima: boolean }) {
  const tipo = MOVIMENTO[m.tipo];
  return (
    <li className="grid grid-cols-[64px_20px_1fr_auto] items-start gap-2">
      <span className="numeral pt-[2px] text-right font-display text-[22px] leading-[24px] font-extrabold text-tinta">{m.hora}</span>
      <span className="relative flex justify-center self-stretch">
        <span className={`absolute top-0 w-[3px] bg-tinta ${ultima ? "h-[24px]" : "h-full"}`} aria-hidden="true" />
        <span className="relative mt-[6px] size-[14px] bg-acento" aria-hidden="true" />
      </span>
      <div className="min-w-0 pb-2">
        <p className="truncate font-semibold text-tinta">{m.descricao}</p>
        <p className="flex items-center gap-1 truncate text-rotulo font-normal text-tinta-fraca">
          <Icone nome={tipo.icone} className="size-[14px] shrink-0 text-acento-texto" />
          {tipo.texto}, {m.placa}
        </p>
      </div>
      {m.valor === undefined ? <span /> : <Dinheiro centavos={m.valor} className="font-display text-[22px] leading-[24px] font-extrabold text-tinta" />}
    </li>
  );
}
