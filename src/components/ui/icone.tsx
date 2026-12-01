import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Conjunto de ícones próprio da Girax: carro, dinheiro e peças (DESIGN.md, seção 6).
 * Mesma grade de 24 px e mesmo traço de 1,7 px. Use e abuse: todo item, dado e estado leva ícone.
 * Referência visual: docs/design/proposta/painel.html.
 */
const ICONES = {
  // ---- interface ----
  painel: (
    <>
      <path d="M4 15a8 8 0 1 1 16 0" />
      <path d="M12 15l4.2-5.2" />
      <circle cx="12" cy="15" r="1.2" fill="currentColor" />
      <path d="M6.2 9.2l.9.9M12 5.6v1.2M17.8 9.2l-.9.9" />
    </>
  ),
  sino: (
    <>
      <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  busca: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  mais: <path d="M12 5v14M5 12h14" />,
  baixo: <path d="M7 10l5 5 5-5" />,
  escudo: (
    <>
      <path d="M12 3.5l7 2.8v5.2c0 4.3-2.9 7.5-7 9-4.1-1.5-7-4.7-7-9V6.3z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  alerta: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.4v.1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.1" />
    </>
  ),
  arquivo: (
    <>
      <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" />
      <path d="M13.5 3.5V8H18M9.5 17v-3M12 17v-5M14.5 17v-2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4.2 19.8l1.1-3.9A8 8 0 1 1 8.2 19z" />
      <path d="M9 8.6c.3 2.7 2.6 5 5.4 5.4l1.2-1.3-2-1-.8.7a4.4 4.4 0 0 1-1.8-1.8l.7-.8-1-2z" />
    </>
  ),
  usuario: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M4.8 20c.7-3.6 3.5-5.5 7.2-5.5s6.5 1.9 7.2 5.5" />
    </>
  ),
  sair: (
    <>
      <path d="M9.5 4.5h-4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h4" />
      <path d="M15 8l4 4-4 4M19 12H9.5" />
    </>
  ),
  sol: (
    <>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M18.4 5.6l-1.3 1.3M6.9 17.1l-1.3 1.3" />
    </>
  ),
  lua: <path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z" />,
  // ---- dinheiro ----
  nota: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M5.8 9v.1M18.2 15v.1" />
    </>
  ),
  moedas: (
    <>
      <ellipse cx="9" cy="7.5" rx="5.5" ry="2.5" />
      <path d="M3.5 7.5v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4" />
      <path d="M3.5 11.5v4c0 1.4 2.5 2.5 5.5 2.5M14.5 12.8c.6.1 1.2.2 1.8.2 2.6 0 4.7-1 4.7-2.2V7" />
      <ellipse cx="16.3" cy="5.5" rx="4.7" ry="2.2" />
    </>
  ),
  cifrao: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.6 9.4c-.4-1-1.4-1.5-2.6-1.5-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2.1 2.6.9 2.6 2.1-1.1 2-2.6 2c-1.3 0-2.3-.6-2.7-1.6M12 6.3v1.6M12 16.1v1.6" />
    </>
  ),
  alta: (
    <>
      <path d="M3.5 17l5.5-5.5 3.5 3.5 7-7.5" />
      <path d="M15 7.5h5v5" />
    </>
  ),
  recibo: (
    <>
      <path d="M6 3.5h12v17l-2.5-1.6L13 20.5l-2.5-1.6L8 20.5 6 18.9z" />
      <path d="M9 8h6M9 11.5h6M9 15h3.5" />
    </>
  ),
  cofre: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.2" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 9.6v4.8M9.6 12h4.8M7 19.5v1.5M17 19.5v1.5" />
    </>
  ),
  // ---- carro ----
  carro: (
    <>
      <path d="M3.5 15.5v-3.2l1.8-4.6a2 2 0 0 1 1.9-1.3h9.6a2 2 0 0 1 1.9 1.3l1.8 4.6v3.2" />
      <path d="M2.8 15.5h18.4v2.2a.8.8 0 0 1-.8.8h-2.2v-1.5H5.8V18.5H3.6a.8.8 0 0 1-.8-.8z" />
      <circle cx="7.4" cy="12.6" r="1" fill="currentColor" />
      <circle cx="16.6" cy="12.6" r="1" fill="currentColor" />
      <path d="M6.2 9.4h11.6" />
    </>
  ),
  "carro-lado": (
    <>
      <path d="M2.5 15.5v-2.6l2.2-1.2 2.4-3.6a2 2 0 0 1 1.7-.9h5.2a3 3 0 0 1 2.2 1l2.3 2.6 2 .6a1.6 1.6 0 0 1 1.1 1.5v2.6z" />
      <circle cx="7.2" cy="16.2" r="2" />
      <circle cx="16.8" cy="16.2" r="2" />
      <path d="M9 7.9l-1.6 3h8.5L13.8 8.4" />
    </>
  ),
  "chave-carro": (
    <>
      <rect x="8" y="8" width="8" height="13" rx="3" />
      <path d="M12 11.5v.1M12 14.5v.1M12 17.5v.1" />
      <path d="M12 8V6.5M10 4.5a2 2 0 1 1 4 0" />
    </>
  ),
  combustivel: (
    <>
      <path d="M5 20.5V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5v15" />
      <path d="M3.5 20.5h12M7 8.5h5M14 9.5h2a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8l-2.5-2" />
    </>
  ),
  // ---- peças ----
  disco: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.6" />
      <circle cx="12" cy="6.4" r=".9" />
      <circle cx="17.1" cy="9.2" r=".9" />
      <circle cx="17.1" cy="14.8" r=".9" />
      <circle cx="12" cy="17.6" r=".9" />
      <circle cx="6.9" cy="14.8" r=".9" />
      <circle cx="6.9" cy="9.2" r=".9" />
    </>
  ),
  pneu: (
    <>
      <circle cx="12" cy="12" r="9.3" />
      <circle cx="12" cy="12" r="5.4" />
      <circle cx="12" cy="12" r="1.5" />
      <path d="M12 6.6V10.5M12 13.5v3.9M6.8 10.3l3.8 1.2M13.4 12.5l3.8 1.2M8.8 17l2.3-3.2M12.9 10.2l2.3-3.2" />
    </>
  ),
  vela: (
    <>
      <path d="M10 2.8h4v3.2h-4zM9 6h6v3.4H9z" />
      <path d="M8 9.4h8l-1 3.4H9z" />
      <path d="M9.5 12.8v3.2h5v-3.2" />
      <path d="M12 16v3.4M10.6 19.4h2.8M12 19.4v1.7" />
    </>
  ),
  pistao: (
    <>
      <rect x="6" y="2.8" width="12" height="9.5" rx="1.6" />
      <path d="M6 5.4h12M6 7.4h12" />
      <path d="M9.5 12.3l-1.2 8.2M14.5 12.3l1.2 8.2" />
      <circle cx="12" cy="14.2" r="1.3" />
      <circle cx="8.9" cy="20.6" r="1.6" />
      <circle cx="15.1" cy="20.6" r="1.6" />
    </>
  ),
  amortecedor: (
    <>
      <path d="M12 2.5v4.2" />
      <rect x="9.3" y="6.7" width="5.4" height="6" rx="1" />
      <path d="M12 12.7v3.2" />
      <path d="M8 13.8c2.6.6 5.4.6 8 0M8 16c2.6.6 5.4.6 8 0M8 18.2c2.6.6 5.4.6 8 0" />
      <circle cx="12" cy="20.8" r="1.4" />
    </>
  ),
  bateria: (
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2" />
      <path d="M7 7.5V5.5h3v2M14 7.5V5.5h3v2" />
      <path d="M6.8 13.5h3M8.3 12v3M14.2 13.5h3" />
    </>
  ),
  filtro: (
    <>
      <path d="M6.5 8.5h11l1 11a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />
      <path d="M8 8.5V6.2a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2.3" />
      <path d="M9.5 3.5h5M7.2 12.5h9.6M7.6 16.5h8.8" />
    </>
  ),
  gota: (
    <>
      <path d="M12 3.5s6 6.2 6 10.4a6 6 0 0 1-12 0c0-4.2 6-10.4 6-10.4z" />
      <path d="M9.2 14.2a3 3 0 0 0 2.3 2.7" />
    </>
  ),
  engrenagem: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8l1.2 2.4a6.8 6.8 0 0 1 1.9.8l2.5-.9 1.9 1.9-.9 2.5c.4.6.7 1.2.8 1.9l2.4 1.2v2.7l-2.4 1.2a6.8 6.8 0 0 1-.8 1.9l.9 2.5-1.9 1.9-2.5-.9c-.6.4-1.2.7-1.9.8L12 21.2l-1.2-2.4a6.8 6.8 0 0 1-1.9-.8l-2.5.9-1.9-1.9.9-2.5a6.8 6.8 0 0 1-.8-1.9L2.2 12.4V9.7l2.4-1.2c.1-.7.4-1.3.8-1.9l-.9-2.5 1.9-1.9 2.5.9c.6-.4 1.2-.7 1.9-.8z" />
    </>
  ),
  correia: (
    <>
      <circle cx="6.5" cy="8" r="3.5" />
      <circle cx="17" cy="9.5" r="2.5" />
      <circle cx="12" cy="17.5" r="3" />
      <path d="M6.5 4.5l10.5 4.6M9.8 9.4l2.1 5.1M14.5 11.2l-.9 3.6M3 8l1.7 7.3" />
    </>
  ),
  chave: <path d="M14.5 6.2a4.3 4.3 0 0 0 5.3 5.3L19 12.3 8.6 22.7a1.9 1.9 0 0 1-2.7-2.7L16.3 9.6l.8-.8a4.3 4.3 0 0 0-5.3-5.3l2.6 2.6-1.8 1.8L8 3.3" />,
  escapamento: (
    <>
      <path d="M2.5 14h4.5c1 0 1.5-.5 2-1.5l.7-1.5c.5-1 1.1-1.5 2.3-1.5h3.5" />
      <rect x="15" y="7.5" width="6.5" height="5.5" rx="2" />
      <path d="M2.5 17.5H7M10 17.5h4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomeDeIcone = keyof typeof ICONES;
export const NOMES_DE_ICONE = Object.keys(ICONES) as NomeDeIcone[];

/** Ícone da Girax. Decorativo por padrão: o texto ao lado diz o que é. */
export function Icone({
  nome,
  className,
  ...resto
}: { nome: NomeDeIcone } & Omit<ComponentProps<"svg">, "children">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-[20px] shrink-0", className)}
      {...resto}
    >
      {ICONES[nome]}
    </svg>
  );
}
