import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { Minigrafico } from "@/components/graficos/minigrafico";
import { valorDoIndicador, variacaoComSinal } from "@/components/graficos/formato";
import { variacaoEmPontosBase, type Indicador } from "@/modules/painel/desempenho";

const ICONE: Record<string, NomeDeIcone> = {
  faturamento: "cifrao",
  ticket: "recibo",
  aprovacao: "check",
  abertas: "chave",
  retornos: "relogio",
  ocupacao: "painel",
};

/** Arco de 180 graus com marcas a cada 5% e o ponteiro no valor. Dourado até o ponteiro, grafite depois. */
function Arco({ pontosBase }: { pontosBase: number }) {
  const ponto = (p: number, r: number) => {
    const a = ((-180 + (p / 100) * 180) * Math.PI) / 180;
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const;
  };
  const percentual = Math.min(100, Math.max(0, pontosBase / 100));
  return (
    <svg viewBox="0 0 200 108" className="mx-auto h-[86px] w-[160px]" aria-hidden="true">
      {Array.from({ length: 21 }, (_, i) => i * 5).map((p) => {
        const [x1, y1] = ponto(p, 88);
        const [x2, y2] = ponto(p, p % 25 === 0 ? 68 : 76);
        return <line key={p} x1={x1} y1={y1} x2={x2} y2={y2} className={p <= percentual ? "stroke-acento" : "stroke-linha-forte"} strokeWidth="3" />;
      })}
      <g transform={`rotate(${-90 + (percentual / 100) * 180} 100 100)`}>
        <line x1="100" y1="100" x2="100" y2="38" className="stroke-tinta" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="7" className="fill-acento" />
    </svg>
  );
}

/**
 * Mostrador de indicador: bloco escuro de instrumento. Indicador em percentual ganha o arco com ponteiro; os demais,
 * a linha dos últimos 14 dias. O valor é grande, com a variação em seta e sinal (a cor nunca é a única pista).
 */
export function MostradorDeIndicador({ i }: { i: Indicador }) {
  const variacao = variacaoEmPontosBase(i.valor, i.anterior);
  const subiu = (variacao ?? 0) >= 0;
  return (
    <article data-tema="escuro" className="painel flex flex-col bg-superficie p-2 text-tinta [--chanfro:22px]">
      <div className="flex items-center justify-between">
        <p className="text-rotulo font-semibold text-tinta-muda">{i.rotulo}</p>
        <Icone nome={ICONE[i.id] ?? "painel"} className="size-[20px] text-acento-texto" />
      </div>
      <div className="my-1 min-h-[86px]">
        {i.formato === "percentual" ? <Arco pontosBase={i.valor} /> : <div className="pt-4"><Minigrafico valores={i.serie} className="h-[56px]" /></div>}
      </div>
      <p className="numeral font-display text-[26px] leading-[30px] font-extrabold md:text-[40px] md:leading-[40px]">{valorDoIndicador(i.valor, i.formato)}</p>
      <p className="mt-[2px] flex items-center gap-1 text-rotulo font-semibold text-tinta-muda">
        <Icone nome={subiu ? "alta" : "baixo"} className="size-[16px] text-acento-texto" />
        {variacaoComSinal(variacao)}
        <span className="font-normal text-tinta-fraca">no mês</span>
      </p>
    </article>
  );
}
