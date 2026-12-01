"use client";

import { useId, useState } from "react";
import { caminhoDaLinha } from "@/modules/painel/desempenho";
import { dinheiroCompacto } from "./formato";

const L = 1000;
const A = 290;
const MARGEM = { esquerda: 76, direita: 12, topo: 12, base: 26 };

/**
 * Faturamento diário do mês contra o mês anterior. Ao passar o mouse (ou tocar), uma mira mostra os dois valores
 * do dia. A linha dourada é o mês atual; a prateada tracejada, o anterior. A tabela escondida repete os números
 * para leitor de tela.
 */
export function GraficoDeLinha({
  atual,
  anterior,
  meta,
}: {
  atual: readonly number[];
  anterior: readonly number[];
  /** Linha de referência opcional, em centavos por dia. */
  meta?: number;
}) {
  const titulo = useId();
  const [ativo, setAtivo] = useState<number | null>(null);
  const dias = Math.max(atual.length, anterior.length);
  const maximoBruto = Math.max(...atual, ...anterior, meta ?? 0, 1);
  const passo = 50_000; // degraus de R$ 500
  const maximo = Math.ceil(maximoBruto / passo) * passo;
  const larguraUtil = L - MARGEM.esquerda - MARGEM.direita;
  const alturaUtil = A - MARGEM.topo - MARGEM.base;
  const x = (i: number) => MARGEM.esquerda + (dias === 1 ? 0 : (i * larguraUtil) / (dias - 1));
  const y = (v: number) => MARGEM.topo + alturaUtil - (v * alturaUtil) / maximo;
  /** Cada série ocupa só a fatia do eixo que os seus dias cobrem. */
  const geometria = (pontos: number) => ({
    largura: dias === 1 ? 0 : (larguraUtil * (pontos - 1)) / (dias - 1),
    altura: alturaUtil,
    maximo,
  });
  const grade = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maximo * f));
  const rotulosX = Array.from({ length: dias }, (_, i) => i + 1).filter((d) => d === 1 || d % 5 === 0);

  function mover(evento: React.PointerEvent<SVGSVGElement>) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    const px = ((evento.clientX - caixa.left) / caixa.width) * L;
    const indice = Math.round(((px - MARGEM.esquerda) / larguraUtil) * (dias - 1));
    setAtivo(Math.min(dias - 1, Math.max(0, indice)));
  }

  const a: number | undefined = ativo === null ? undefined : atual[ativo];
  const b: number | undefined = ativo === null ? undefined : anterior[ativo];

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${L} ${A}`}
        className="h-auto w-full touch-pan-y"
        role="img"
        aria-labelledby={titulo}
        onPointerMove={mover}
        onPointerDown={mover}
        onPointerLeave={() => setAtivo(null)}
      >
        <title id={titulo}>Faturamento diário do mês contra o mês anterior</title>
        {grade.map((v) => (
          <g key={v}>
            <line x1={MARGEM.esquerda} x2={L - MARGEM.direita} y1={y(v)} y2={y(v)} className="stroke-linha" strokeWidth="1" />
            <text x={MARGEM.esquerda - 8} y={y(v) + 4} textAnchor="end" className="fill-tinta-fraca" fontSize="13">
              {dinheiroCompacto(v)}
            </text>
          </g>
        ))}
        {rotulosX.map((d) => (
          <text key={d} x={x(d - 1)} y={A - 6} textAnchor="middle" className="fill-tinta-fraca" fontSize="13">
            {d}
          </text>
        ))}
        {meta ? (
          <line x1={MARGEM.esquerda} x2={L - MARGEM.direita} y1={y(meta)} y2={y(meta)} className="stroke-tinta-fraca" strokeWidth="1" strokeDasharray="2 4" />
        ) : null}
        <g transform={`translate(${MARGEM.esquerda} ${MARGEM.topo})`}>
          <path
            d={caminhoDaLinha(anterior, geometria(anterior.length))}
            fill="none"
            className="stroke-tinta-fraca"
            strokeWidth="1.5"
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={caminhoDaLinha(atual, geometria(atual.length))}
            fill="none"
            className="stroke-acento"
            strokeWidth="2.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
        {ativo !== null ? (
          <g>
            <line x1={x(ativo)} x2={x(ativo)} y1={MARGEM.topo} y2={A - MARGEM.base} className="stroke-tinta-muda" strokeWidth="1" />
            {a !== undefined ? <rect x={x(ativo) - 4} y={y(a) - 4} width="8" height="8" className="fill-acento" /> : null}
            {b !== undefined ? <rect x={x(ativo) - 3} y={y(b) - 3} width="6" height="6" className="fill-tinta-fraca" /> : null}
          </g>
        ) : null}
      </svg>

      {ativo !== null ? (
        <div
          className="pointer-events-none absolute top-1 min-w-[150px] bg-superficie-3 px-2 py-1 text-rotulo"
          style={{ left: `clamp(0px, calc(${(x(ativo) / L) * 100}% - 75px), calc(100% - 150px))` }}
          role="status"
        >
          <p className="font-semibold text-tinta">Dia {ativo + 1}</p>
          <p className="numeral text-acento-texto">Este mês: {a === undefined ? "sem dado" : dinheiroCompacto(a)}</p>
          <p className="numeral text-tinta-muda">Mês anterior: {b === undefined ? "sem dado" : dinheiroCompacto(b)}</p>
        </div>
      ) : null}

      <figcaption className="mt-1 flex flex-wrap items-center gap-3 text-rotulo font-normal text-tinta-fraca">
        <span className="flex items-center gap-1">
          <span className="inline-block h-[3px] w-3 bg-acento" /> Este mês
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-0 w-3 border-t-2 border-dashed border-tinta-fraca" /> Mês anterior
        </span>
      </figcaption>

      <table className="sr-only">
        <caption>Faturamento por dia</caption>
        <thead>
          <tr>
            <th scope="col">Dia</th>
            <th scope="col">Este mês</th>
            <th scope="col">Mês anterior</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: dias }, (_, i) => (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              <td>{atual[i] === undefined ? "sem dado" : dinheiroCompacto(atual[i])}</td>
              <td>{anterior[i] === undefined ? "sem dado" : dinheiroCompacto(anterior[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
