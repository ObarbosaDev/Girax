import Link from "next/link";
import type { ReactNode } from "react";
import { Capa, tomDaPosicao } from "@/components/girax/capa";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Placa } from "@/components/girax/placa";
import { Minigrafico } from "@/components/graficos/minigrafico";
import { valorDoIndicador, variacaoComSinal } from "@/components/graficos/formato";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import type { Oportunidade } from "@/modules/diagnostico/analisar";
import { iconeDoServico } from "@/modules/veiculos/icone-do-servico";
import {
  variacaoEmPontosBase,
  type Indicador,
  type Movimentacao,
  type TipoDeMovimentacao,
} from "@/modules/painel/desempenho";

/** Título de uma seção, com o rótulo à esquerda e um atalho opcional à direita. */
export function Secao({
  titulo,
  atalho,
  children,
  id,
}: {
  titulo: string;
  atalho?: { href: string; texto: string };
  children: ReactNode;
  id: string;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-2">
        <h2 id={id} className="font-display text-[34px] leading-[36px] font-extrabold text-tinta">
          {titulo}
        </h2>
        {atalho ? (
          <Link href={atalho.href} className="shrink-0 font-semibold text-acento-texto underline underline-offset-4 hover:text-tinta">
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
      className="-mx-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-2 pb-2 md:-mx-4 md:px-4 lg:mx-0 lg:px-0"
    >
      {children}
    </ul>
  );
}

/** Cartão de oportunidade: capa com o ícone do serviço e a placa, e embaixo quem chamar e quanto vale. */
export function CartaoDeOportunidade({ o, posicao }: { o: Oportunidade; posicao: number }) {
  return (
    <li className="w-[236px] shrink-0 snap-start">
      <Link
        href="/app/oportunidades"
        className="painel group block bg-superficie transition-transform hover:-translate-y-[2px] focus-visible:outline-offset-4"
      >
        <Capa icone={iconeDoServico(o.servico)} tom={tomDaPosicao(posicao)} className="min-h-[132px]">
          <Placa valor={o.placa} tamanho="sm" />
        </Capa>
        <div className="p-2">
          <p className="truncate font-semibold text-tinta" title={o.cliente}>
            {o.cliente ?? "Cliente sem nome"}
          </p>
          <p className="truncate text-rotulo font-normal text-tinta-fraca">{o.servico ?? "Serviço não informado"}</p>
          <p className="numeral mt-1 font-display text-[30px] leading-[32px] font-extrabold text-tinta">
            {o.estimativa ? <span className="text-tinta-fraca">≈ </span> : null}
            <Dinheiro centavos={o.valor} />
          </p>
          <p className="mt-[2px] flex items-center gap-1 text-rotulo font-normal text-tinta-fraca">
            <Icone nome={o.temContato ? "whatsapp" : "alerta"} className="size-[14px]" />
            {o.temContato ? `Há ${o.idadeEmDias} dias, pronto para chamar` : "Sem telefone cadastrado"}
          </p>
        </div>
      </Link>
    </li>
  );
}

/** Indicador do mês: valor grande, variação com sinal e seta, e a linha dos últimos 14 dias. */
export function CartaoDeIndicador({ i }: { i: Indicador }) {
  const variacao = variacaoEmPontosBase(i.valor, i.anterior);
  const subiu = (variacao ?? 0) >= 0;
  return (
    <div className="painel flex flex-col gap-1 bg-superficie p-2 [--chanfro:14px]">
      <p className="text-rotulo text-tinta-fraca">{i.rotulo}</p>
      <p className="numeral font-display text-[32px] leading-[34px] font-extrabold text-tinta">{valorDoIndicador(i.valor, i.formato)}</p>
      <p className="flex items-center gap-1 text-rotulo font-semibold text-tinta-muda">
        <Icone nome={subiu ? "alta" : "baixo"} className="size-[16px] text-acento-texto" />
        {variacaoComSinal(variacao)}
        <span className="font-normal text-tinta-fraca">no mês</span>
      </p>
      <Minigrafico valores={i.serie} />
    </div>
  );
}

const ETAPA_ICONE: Record<string, NomeDeIcone> = {
  Aguardando: "relogio",
  "Em execução": "engrenagem",
  "Aguardando peça": "filtro",
  Pronto: "check",
};

/** Cartão de etapa do pátio: o número da fila em destaque sobre uma capa. */
export function CartaoDeEtapa({ etapa, quantidade, posicao }: { etapa: string; quantidade: number; posicao: number }) {
  return (
    <div className="painel bg-superficie">
      <Capa icone={ETAPA_ICONE[etapa] ?? "carro"} tom={tomDaPosicao(posicao + 2)} className="min-h-[104px]">
        <span className="numeral font-display text-[64px] leading-[56px] font-extrabold">{quantidade}</span>
      </Capa>
      <p className="p-2 font-semibold text-tinta">{etapa}</p>
    </div>
  );
}

/** Barra de serviço: miniatura com o ícone, o nome, a barra proporcional ao maior e o valor. */
export function LinhaDeServico({ servico, valor, maximo, posicao }: { servico: string; valor: number; maximo: number; posicao: number }) {
  const largura = maximo === 0 ? 0 : Math.max(4, Math.round((valor / maximo) * 100));
  return (
    <li className="grid grid-cols-[48px_1fr_auto] items-center gap-2">
      <Capa icone={iconeDoServico(servico)} tom={tomDaPosicao(posicao)} miniatura className="min-h-0 size-[48px] p-0" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-tinta">{servico}</p>
        <div className="mt-[6px] h-[8px] bg-superficie-3">
          <div className="h-full bg-acento" style={{ width: `${largura}%` }} />
        </div>
      </div>
      <Dinheiro centavos={valor} className="font-semibold text-tinta" />
    </li>
  );
}

const MOVIMENTO: Record<TipoDeMovimentacao, { icone: NomeDeIcone; texto: string }> = {
  recebido: { icone: "cifrao", texto: "Recebido" },
  aprovado: { icone: "check", texto: "Orçamento aprovado" },
  entrada: { icone: "carro", texto: "Entrou no pátio" },
  pronto: { icone: "chave", texto: "Pronto para entrega" },
};

/** Linha do feed de movimentações. */
export function LinhaDeMovimento({ m }: { m: Movimentacao }) {
  const tipo = MOVIMENTO[m.tipo];
  return (
    <li className="grid grid-cols-[48px_1fr_auto] items-center gap-2 py-[10px]">
      <span className="grid size-[48px] place-items-center bg-superficie-3 text-acento-texto">
        <Icone nome={tipo.icone} className="size-[24px]" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold text-tinta">{m.descricao}</p>
        <p className="truncate text-rotulo font-normal text-tinta-fraca">
          {tipo.texto}, {m.placa}, {m.hora}
        </p>
      </div>
      {m.valor === undefined ? null : <Dinheiro centavos={m.valor} className="font-semibold text-tinta" />}
    </li>
  );
}
