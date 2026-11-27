import { cn } from "@/lib/utils";

/**
 * Marca da Girax: o arco de um mostrador com o traço da leitura (DESIGN.md e tese, cap. 17).
 * Lê-se como um G e como um instrumento de precisão. O traço usa o acento; o arco usa a cor do texto.
 */
export function Marca({ tamanho = 32, className }: { tamanho?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={tamanho}
      height={tamanho}
      aria-hidden="true"
      className={cn("shrink-0 text-tinta", className)}
    >
      <circle
        cx="50"
        cy="50"
        r="37"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray="176 56"
        transform="rotate(128 50 50)"
      />
      <line x1="50" y1="50" x2="80" y2="26" stroke="var(--acento)" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

/** Marca com o nome ao lado. */
export function MarcaComNome({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Marca tamanho={32} />
      <span className="metrica text-tinta" style={{ fontSize: 24, lineHeight: "24px" }}>
        GIRAX
      </span>
    </span>
  );
}
