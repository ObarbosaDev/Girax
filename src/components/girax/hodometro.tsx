import type { CSSProperties } from "react";
import { formatar, formatarPontosBase, type Centavos } from "@/lib/dinheiro";
import { cn } from "@/lib/utils";

/** Duas voltas de 0 a 9, para o giro ter volume antes de parar no dígito certo. */
const DIGITOS = Array.from({ length: 20 }, (_, k) => k % 10);

/**
 * Hodômetro: o dinheiro aparece em rodas de dígitos que giram ao carregar, como o nome da marca
 * (DESIGN.md, seção 1). É o momento memorável da interface. Componente de servidor: o giro é CSS puro,
 * e `prefers-reduced-motion` o desliga. Encolhe para caber na largura, e nunca passa de `max`.
 *
 * Deve ficar dentro de um painel escuro (`.instrumentos`): as rodas e os dígitos são sempre escuros e dourados.
 */
export function Hodometro({
  valor,
  tipo = "dinheiro",
  max = 128,
  preencher = 1,
  className,
}: {
  /** Em centavos quando `tipo` é "dinheiro" (ADR 0003); um número inteiro comum quando é "inteiro". */
  valor: Centavos;
  tipo?: "dinheiro" | "inteiro";
  /** Tamanho máximo da fonte, em px. */
  max?: number;
  /** Quantidade mínima de rodas: completa à esquerda com zeros apagados, como um hodômetro de verdade. */
  preencher?: number;
  className?: string;
}) {
  const completo = tipo === "dinheiro" ? formatar(valor) : valor.toLocaleString("pt-BR"); // "R$ 25.155,50" ou "1.240"
  const negativo = valor < 0;
  const semFormato = completo.replace(/[^\d.,]/g, ""); // "25.155,50"
  const zerosAcrescentados = Math.max(0, preencher - semFormato.replace(/\D/g, "").length);
  const numero = "0".repeat(zerosAcrescentados) + semFormato;

  let indice = 0;
  const pecas = [...numero].map((c, posicao) => {
    if (c === "." || c === ",") {
      return (
        <span key={`s${posicao}`} className="sep" aria-hidden="true">
          {c}
        </span>
      );
    }
    const i = indice++;
    return (
      <span key={`d${posicao}`} className={cn("roda", posicao < zerosAcrescentados && "apagada")} style={{ "--d": Number(c), "--i": i } as CSSProperties} aria-hidden="true">
        <span className="faixa">
          {DIGITOS.map((d, k) => (
            <i key={k}>{d}</i>
          ))}
        </span>
      </span>
    );
  });

  const digitos = indice;
  const separadores = numero.length - digitos;
  // Largura em em: rodas de 0,6, separadores de 0,2, a moeda e os espaços entre as peças.
  const larg =
    digitos * 0.6 + separadores * 0.2 + (tipo === "dinheiro" ? 0.8 : 0) + (numero.length + 1) * 0.05 + (negativo ? 0.3 : 0);

  return (
    <div className={cn("hodometro-caixa", className)}>
      <div
        className="hodometro"
        role="img"
        aria-label={completo}
        style={{ "--larg": larg, "--max": `${max}px` } as CSSProperties}
      >
        {negativo ? (
          <span className="sep" aria-hidden="true">
            −
          </span>
        ) : null}
        {tipo === "dinheiro" ? (
          <span className="moeda" aria-hidden="true">
            R$
          </span>
        ) : null}
        {pecas}
      </div>
    </div>
  );
}

/**
 * Mostrador: arco de 270 graus com marcas e um ponteiro que varre até a leitura ao carregar.
 * Sem leitura (`null`), mostra "Dados insuficientes" em vez de chutar (RN-51).
 */
export function Mostrador({
  pontosBase,
  rotulo,
  className,
}: {
  /** Leitura em pontos-base: 6000 é 60%. */
  pontosBase: number | null;
  rotulo: string;
  className?: string;
}) {
  const R = 76;
  const inicio = 135;
  const fracao = pontosBase === null ? 0 : Math.min(1, Math.max(0, pontosBase / 10_000));
  const fim = inicio + 270 * fracao;
  const ponto = (graus: number, raio: number) => {
    const a = (graus * Math.PI) / 180;
    return [100 + raio * Math.cos(a), 100 + raio * Math.sin(a)] as const;
  };

  const [x1, y1] = ponto(inicio, R);
  const [xf, yf] = ponto(inicio + 270, R);
  const [x2, y2] = ponto(fim, R);
  const arco = `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 ${270 * fracao > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const fundo = `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 1 1 ${xf.toFixed(1)} ${yf.toFixed(1)}`;

  const rotuloAcessivel = pontosBase === null ? `${rotulo}: dados insuficientes` : `${rotulo}: ${formatarPontosBase(pontosBase)}`;

  return (
    <div className={cn("grid justify-items-center text-center", className)}>
      <svg viewBox="0 0 200 170" role="img" aria-label={rotuloAcessivel} className="w-full max-w-[250px] overflow-visible">
        <path d={fundo} fill="none" stroke="#2a2f36" strokeWidth="10" strokeLinecap="round" />
        {fracao > 0 ? (
          <path d={arco} fill="none" stroke="#d4af37" strokeWidth="10" strokeLinecap="round" />
        ) : null}
        {Array.from({ length: 28 }, (_, k) => {
          const grande = k % 3 === 0;
          const [ax, ay] = ponto(inicio + (270 * k) / 27, 62);
          const [bx, by] = ponto(inicio + (270 * k) / 27, grande ? 52 : 57);
          return (
            <line
              key={k}
              x1={ax}
              y1={ay}
              x2={bx}
              y2={by}
              stroke={grande ? "rgba(195,202,210,.6)" : "rgba(195,202,210,.25)"}
              strokeWidth={grande ? 2 : 1.2}
              strokeLinecap="round"
            />
          );
        })}
        {pontosBase !== null ? (
          <g className="agulha" style={{ "--angulo": `${fim}deg` } as CSSProperties}>
            <line x1="100" y1="100" x2="164" y2="100" stroke="#f5f6f7" strokeWidth="3" strokeLinecap="round" />
            <circle cx="100" cy="100" r="7" fill="#0a0b0e" stroke="#f5f6f7" strokeWidth="3" />
          </g>
        ) : null}
      </svg>
      <div className="relative -mt-[34px]">
        {pontosBase === null ? (
          <b className="metrica texto-ouro block" style={{ fontSize: 22, lineHeight: "26px" }}>
            Dados insuficientes
          </b>
        ) : (
          <b className="metrica texto-ouro block" style={{ fontSize: 46, lineHeight: 1 }}>
            {formatarPontosBase(pontosBase)}
          </b>
        )}
        <span className="mt-[6px] block text-rotulo text-tinta-fraca">{rotulo}</span>
      </div>
    </div>
  );
}
