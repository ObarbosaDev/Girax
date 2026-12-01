import { cn } from "@/lib/utils";
import { LogoLaminas, SimboloLaminas } from "./logo/laminas";

/**
 * Marca da Girax: o G de lâminas (src/components/girax/logo/laminas.tsx). A moldura usa a cor do texto e o esporão do G
 * usa o dourado. `Marca` é só a moldura, para espaços pequenos; `MarcaComNome` é o G com IRAX dentro, que lê GIRAX.
 */
export function Marca({ tamanho = 32, className }: { tamanho?: number; className?: string }) {
  return <SimboloLaminas className={cn("shrink-0 text-tinta", className)} titulo="Girax" style={{ width: tamanho * 1.8 }} />;
}

/** O logo completo, em altura de cabeçalho. A cor do corpo é a do texto do tema. */
export function MarcaComNome({ className }: { className?: string }) {
  return <LogoLaminas titulo="Girax" className={cn("w-[132px] shrink-0 text-tinta", className)} />;
}
