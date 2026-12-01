import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { cn } from "@/lib/utils";

/** Régua de 0 a `fim`: marcas pequenas a cada passo, grandes a cada quatro, e o trecho já percorrido em dourado. */
function Regua({ valor, fim }: { valor: number; fim: number }) {
  const marcas = Array.from({ length: 33 }, (_, i) => i);
  const x = (i: number) => 4 + (i / 32) * 192;
  const preenchido = (valor / fim) * 32;
  return (
    <svg viewBox="0 0 200 22" className="h-[22px] w-full" role="img" aria-label={`${valor} de ${fim}`}>
      {marcas.map((i) => (
        <line key={i} x1={x(i)} x2={x(i)} y1={i % 4 === 0 ? 2 : 8} y2={16} className={i <= preenchido ? "stroke-acento" : "stroke-linha-forte"} strokeWidth="1.6" />
      ))}
      <path d={`M${x(Math.min(32, preenchido)) - 4} 22h8l-4 -5z`} className="fill-tinta" />
    </svg>
  );
}

/**
 * Etiqueta de peça, para o pátio e para as famílias de serviço: faixa dourada em cima, cordão e furo, ícone da
 * peça, número grande, régua de ocupação e uma tira de situação embaixo. O canto superior direito é cortado.
 */
export function EtiquetaDePeca({
  icone,
  rotulo,
  numero,
  unidade,
  situacao,
  situacaoIcone,
  regua,
  destaque = false,
  className,
}: {
  icone: NomeDeIcone;
  rotulo: string;
  numero: string | number;
  unidade?: string;
  situacao: string;
  situacaoIcone: NomeDeIcone;
  regua?: { valor: number; fim: number };
  destaque?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("relative bg-superficie [clip-path:polygon(0_0,calc(100%-24px)_0,100%_24px,100%_100%,0_100%)]", className)}>
      <div className={cn("h-[12px]", destaque ? "bg-acento" : "bg-tinta")} />
      <svg viewBox="0 0 40 26" className="absolute top-[12px] left-1/2 h-[26px] w-[40px] -translate-x-1/2" aria-hidden="true">
        <path d="M20 0v14" className="stroke-tinta-fraca" strokeWidth="2" fill="none" />
        <circle cx="20" cy="17" r="8" className="fill-fundo stroke-tinta-fraca" strokeWidth="2" />
      </svg>
      <div className="flex flex-col items-center px-2 pt-5 pb-2 text-center">
        <Icone nome={icone} className="size-[48px] text-tinta" />
        <p className="mt-1 text-rotulo font-semibold text-tinta-muda">{rotulo}</p>
        <p className="numeral font-display text-[68px] leading-[64px] font-extrabold text-tinta">
          {numero}
          {unidade ? <span className="ml-[4px] text-[22px] leading-[22px] font-bold text-tinta-fraca">{unidade}</span> : null}
        </p>
        {regua ? (
          <div className="mt-1 w-full">
            <Regua valor={regua.valor} fim={regua.fim} />
          </div>
        ) : null}
      </div>
      <div className="flex items-center gap-1 bg-superficie-3 px-2 py-1 text-rotulo font-semibold text-tinta">
        <Icone nome={situacaoIcone} className="size-[16px] text-acento-texto" />
        {situacao}
      </div>
    </article>
  );
}
