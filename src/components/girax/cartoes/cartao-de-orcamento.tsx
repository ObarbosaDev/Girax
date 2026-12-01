import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BotaoLink } from "@/components/ui/button";
import { Icone } from "@/components/ui/icone";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Placa } from "@/components/girax/placa";
import type { Oportunidade } from "@/modules/diagnostico/analisar";
import { iconeDoServico } from "@/modules/veiculos/icone-do-servico";

/** Barras de uma etiqueta de código, tiradas da placa: a mesma placa dá sempre o mesmo desenho. */
function CodigoDeBarras({ texto }: { texto: string }) {
  let x = 0;
  const barras = [...texto.repeat(5)].map((c, i) => {
    const largura = (c.charCodeAt(0) % 3) + 1;
    const barra = { x, largura, cheia: i % 2 === 0 };
    x += largura + 1.5;
    return barra;
  });
  return (
    <svg viewBox={`0 0 ${x} 22`} className="h-[22px] w-full" preserveAspectRatio="none" aria-hidden="true">
      {barras.filter((b) => b.cheia).map((b) => (
        <rect key={b.x} x={b.x} y="0" width={b.largura} height="22" className="fill-tinta" />
      ))}
    </svg>
  );
}

const linha = "flex items-baseline gap-1 border-b border-dotted border-linha-controle py-[7px]";

/**
 * Cartão de orçamento: a ordem de serviço de papel da oficina. Faixa preta com o número, placa desenhada, linhas
 * pontilhadas, carimbo de dias parado, total em quadro duplo, código de barras e canhoto com picote para chamar.
 * O valor estimado (retorno vencido) leva "≈" e o carimbo diz "estimado", porque estimativa não é orçamento (RN-88).
 */
export function CartaoDeOrcamento({ o, acao, className }: { o: Oportunidade; acao?: ReactNode; className?: string }) {
  const numero = String(o.linha).padStart(4, "0");
  return (
    <article className={cn("painel relative bg-superficie [--chanfro:28px]", className ?? "w-[312px] shrink-0 snap-start")}>
      <div className="flex items-center justify-between bg-tinta px-2 py-[10px] text-fundo">
        <span className="font-display text-[22px] leading-[22px] font-extrabold tracking-[0.06em]">
          {o.estimativa ? "RETORNO" : "ORÇAMENTO"} Nº {numero}
        </span>
        <Icone nome={iconeDoServico(o.servico)} className="size-[24px]" />
      </div>

      <div className="relative px-2 pt-2">
        <div className="flex items-center justify-between gap-2">
          <Placa valor={o.placa} tamanho="sm" />
          <span
            className="-rotate-6 border-[3px] border-acento-texto px-1 py-[2px] text-center font-display text-[17px] leading-[17px] font-extrabold tracking-[0.06em] text-acento-texto"
            aria-label={`${o.idadeEmDias} dias parado`}
          >
            {o.estimativa ? "ESTIMADO" : "PARADO"}
            <br />
            <span className="numeral text-[22px] leading-[22px]">{o.idadeEmDias} DIAS</span>
          </span>
        </div>

        <dl className="mt-2 text-rotulo">
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Cliente</dt>
            <dd className="min-w-0 truncate font-semibold text-tinta" title={o.cliente}>
              {o.cliente ?? "Sem nome"}
            </dd>
          </div>
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Serviço</dt>
            <dd className="min-w-0 truncate font-semibold text-tinta" title={o.servico}>
              {o.servico ?? "Não informado"}
            </dd>
          </div>
          <div className={linha}>
            <dt className="w-[62px] shrink-0 text-tinta-fraca">Contato</dt>
            <dd className="numeral min-w-0 truncate font-semibold text-tinta">{o.temContato ? o.telefone : "Sem telefone"}</dd>
          </div>
        </dl>

        <div className="mt-2 flex items-end justify-between border-y-[4px] border-double border-tinta py-1">
          <span className="pb-[6px] text-rotulo font-semibold text-tinta-fraca">TOTAL</span>
          <p className="numeral font-display text-[42px] leading-[44px] font-extrabold text-tinta">
            {o.estimativa ? <span className="text-tinta-fraca">≈ </span> : null}
            <Dinheiro centavos={o.valor} />
          </p>
        </div>

        <div className="mt-2 mb-2">
          <CodigoDeBarras texto={o.placa} />
          <p className="numeral mt-[2px] text-center text-[11px] tracking-[0.3em] text-tinta-fraca">{o.placa}</p>
        </div>
      </div>

      {/* Canhoto com picote */}
      <div className="relative border-t-[3px] border-dashed border-linha-controle">
        <span className="absolute -top-[10px] -left-[10px] size-[20px] bg-fundo" style={{ borderRadius: "999px" }} aria-hidden="true" />
        <span className="absolute -top-[10px] -right-[10px] size-[20px] bg-fundo" style={{ borderRadius: "999px" }} aria-hidden="true" />
        <div className="flex items-center justify-between gap-2 px-2 py-[10px]">
          <p className="flex items-center gap-1 text-rotulo font-semibold text-tinta-muda">
            <Icone nome={o.temContato ? "whatsapp" : "alerta"} className="size-[18px] text-acento-texto" />
            {o.temContato ? "Pronto para chamar" : "Cadastrar telefone"}
          </p>
          {acao ?? (o.temContato ? (
            <BotaoLink href="/app/oportunidades" tamanho="pequeno">
              Chamar
            </BotaoLink>
          ) : (
            <Link href="/app/oportunidades" className="font-semibold text-acento-texto underline underline-offset-4">
              Ver
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
