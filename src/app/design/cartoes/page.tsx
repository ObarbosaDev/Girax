import type { Metadata } from "next";
import { BotaoLink } from "@/components/ui/button";
import { Icone } from "@/components/ui/icone";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Placa } from "@/components/girax/placa";

export const metadata: Metadata = {
  title: "Direções de cartão | Girax",
  robots: { index: false, follow: false },
};

const O = {
  placa: "RTY7U89",
  cliente: "Ana Paula Ferreira",
  servico: "Suspensão dianteira completa",
  telefone: "(27) 99701-2200",
  valor: 480_000,
  dias: 62,
  linha: 14,
};

/** Régua de dias parados: de 0 a 180, com a marca onde o cartão está. Traços sólidos, sem degradê. */
function Regua({ dias }: { dias: number }) {
  const marcas = Array.from({ length: 37 }, (_, i) => i * 5);
  const x = (d: number) => 4 + (d / 180) * 192;
  return (
    <svg viewBox="0 0 200 34" className="h-[34px] w-full" role="img" aria-label={`${dias} dias parado, em uma escala de 0 a 180`}>
      {marcas.map((d) => (
        <line key={d} x1={x(d)} x2={x(d)} y1={d % 30 === 0 ? 8 : 14} y2={22} className={d <= dias ? "stroke-acento" : "stroke-linha-forte"} strokeWidth="1.4" />
      ))}
      <path d={`M${x(dias) - 5} 2h10l-5 8z`} className="fill-tinta" />
      <text x="4" y="32" fontSize="8" className="fill-tinta-fraca">0</text>
      <text x="196" y="32" fontSize="8" textAnchor="end" className="fill-tinta-fraca">180 dias</text>
    </svg>
  );
}

/** Direção A: a ordem de serviço de papel. Linhas pontilhadas, total em quadro duplo e canhoto com picote. */
function CartaoFicha() {
  const linha = "flex items-baseline gap-1 border-b border-dotted border-linha-controle py-[6px]";
  return (
    <article className="painel w-[300px] bg-superficie [--chanfro:26px]">
      <div className="flex items-center justify-between bg-tinta px-2 py-1 text-fundo">
        <span className="font-display text-[22px] font-extrabold tracking-[0.04em]">ORÇAMENTO Nº {String(O.linha).padStart(4, "0")}</span>
        <Icone nome="recibo" className="size-[20px]" />
      </div>
      <div className="px-2 pt-2">
        <Placa valor={O.placa} tamanho="sm" />
        <dl className="mt-2 text-rotulo">
          <div className={linha}><dt className="w-[64px] shrink-0 text-tinta-fraca">Cliente</dt><dd className="min-w-0 truncate font-semibold text-tinta">{O.cliente}</dd></div>
          <div className={linha}><dt className="w-[64px] shrink-0 text-tinta-fraca">Serviço</dt><dd className="min-w-0 truncate font-semibold text-tinta">{O.servico}</dd></div>
          <div className={linha}><dt className="w-[64px] shrink-0 text-tinta-fraca">Parado</dt><dd className="font-semibold text-tinta">{O.dias} dias</dd></div>
        </dl>
        <div className="my-2 flex items-end justify-between border-y-[3px] border-double border-tinta py-1">
          <span className="text-rotulo font-semibold text-tinta-fraca">TOTAL</span>
          <Dinheiro centavos={O.valor} className="font-display text-[38px] leading-[40px] font-extrabold text-tinta" />
        </div>
      </div>
      <div className="flex items-center justify-between border-t-2 border-dashed border-linha-controle px-2 py-1">
        <span className="numeral text-rotulo text-tinta-muda">{O.telefone}</span>
        <BotaoLink href="#" tamanho="pequeno">Chamar</BotaoLink>
      </div>
    </article>
  );
}

/** Direção B: a etiqueta de peça. Furo de cordão, ícone da peça, régua de dias e faixa de situação. */
function CartaoEtiqueta() {
  return (
    <article className="relative w-[220px] bg-superficie [clip-path:polygon(0_0,calc(100%-22px)_0,100%_22px,100%_100%,0_100%)]">
      <div className="h-[10px] bg-acento" />
      <span className="absolute top-[22px] left-1/2 size-[18px] -translate-x-1/2 bg-fundo" style={{ borderRadius: "999px" }} aria-hidden="true" />
      <div className="flex flex-col items-center px-2 pt-6 pb-2 text-center">
        <Icone nome="amortecedor" className="size-[56px] text-tinta" />
        <p className="mt-1 text-rotulo font-semibold text-tinta">{O.servico}</p>
        <p className="numeral mt-1 font-display text-[44px] leading-[44px] font-extrabold text-tinta">
          <Dinheiro centavos={O.valor} />
        </p>
        <div className="mt-2 w-full"><Regua dias={O.dias} /></div>
        <div className="mt-1 w-full text-left">
          <p className="truncate font-semibold text-tinta">{O.cliente}</p>
          <p className="numeral text-rotulo text-tinta-fraca">{O.placa}</p>
        </div>
      </div>
      <div className="flex items-center justify-between bg-superficie-3 px-2 py-1">
        <span className="flex items-center gap-1 text-rotulo font-semibold text-tinta">
          <Icone nome="whatsapp" className="size-[16px] text-acento-texto" />
          Pronto para chamar
        </span>
      </div>
    </article>
  );
}

/** Direção C: o mostrador. Cartão escuro com o valor em hodômetro e o ponteiro marcando os dias parados. */
function CartaoMostrador() {
  const angulo = -90 + (O.dias / 180) * 180;
  const marcas = Array.from({ length: 19 }, (_, i) => i * 10);
  const ponto = (d: number, r: number) => {
    const a = ((-180 + (d / 180) * 180) * Math.PI) / 180;
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const;
  };
  const digitos = (O.valor / 100).toFixed(0).padStart(5, "0").split("");
  return (
    <article data-tema="escuro" className="painel w-[300px] bg-superficie p-2 text-tinta [--chanfro:26px]">
      <div className="flex items-start justify-between">
        <Placa valor={O.placa} tamanho="sm" />
        <span className="text-rotulo text-tinta-fraca">{O.cliente}</span>
      </div>
      <svg viewBox="0 0 200 112" className="mx-auto mt-1 h-[120px] w-[220px]" role="img" aria-label={`${O.dias} dias parado`}>
        {marcas.map((d) => {
          const [x1, y1] = ponto(d, 84);
          const [x2, y2] = ponto(d, d % 30 === 0 ? 70 : 76);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} className={d <= O.dias ? "stroke-acento" : "stroke-linha-forte"} strokeWidth="2.4" />;
        })}
        <g transform={`rotate(${angulo} 100 100)`}>
          <line x1="100" y1="100" x2="100" y2="34" className="stroke-tinta" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="6" className="fill-acento" />
      </svg>
      <p className="text-center font-display text-[26px] leading-[26px] font-extrabold">{O.dias} <span className="text-rotulo font-normal text-tinta-fraca">dias parado</span></p>
      <div className="mt-1 flex items-center justify-between">
        <div>
          <p className="text-rotulo text-tinta-fraca">Valor detectado</p>
          <div className="mt-[2px] flex gap-[3px]" aria-label={`R$ ${(O.valor / 100).toLocaleString("pt-BR")}`}>
            {digitos.map((d, i) => (
              <span key={i} className="numeral grid h-[40px] w-[28px] place-items-center bg-[#0b0c0f] font-display text-[30px] font-extrabold text-acento">{d}</span>
            ))}
          </div>
        </div>
        <BotaoLink href="#" tamanho="pequeno">Chamar</BotaoLink>
      </div>
    </article>
  );
}

export default function PaginaDeCartoes() {
  return (
    <main className="mx-auto max-w-[1100px] px-3 py-5">
      <h1 className="font-display text-[56px] leading-[56px] font-extrabold">Três direções de cartão</h1>
      <p className="mt-1 mb-4 max-w-[60ch] text-tinta-muda">
        O mesmo dado em três jeitos próprios do mundo da oficina. Escolha uma para eu aplicar em todos os cartões do app.
      </p>
      <div className="flex flex-wrap items-start gap-5">
        <figure>
          <CartaoFicha />
          <figcaption className="mt-1 font-semibold">A. Ordem de serviço de papel</figcaption>
        </figure>
        <figure>
          <CartaoEtiqueta />
          <figcaption className="mt-1 font-semibold">B. Etiqueta de peça</figcaption>
        </figure>
        <figure>
          <CartaoMostrador />
          <figcaption className="mt-1 font-semibold">C. Mostrador de instrumento</figcaption>
        </figure>
      </div>
    </main>
  );
}
