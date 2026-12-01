import { cn } from "@/lib/utils";

/**
 * Marca da Girax: o arco de um mostrador com o traço da leitura. Lê-se como um G e como um instrumento
 * de precisão. O arco usa a cor do texto; o traço usa o dourado.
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
      <line x1="50" y1="50" x2="80" y2="26" stroke="#d8b24a" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

/** Marca com o nome ao lado. O nome em prata de metal. */
export function MarcaComNome({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Marca tamanho={36} />
      <span className="metrica texto-prata" style={{ fontSize: 30, lineHeight: "30px", letterSpacing: "0.02em" }}>
        GIRAX
      </span>
    </span>
  );
}
