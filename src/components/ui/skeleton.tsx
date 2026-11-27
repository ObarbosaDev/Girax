import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Esqueleto de carregamento. Use na forma exata do conteúdo, nunca um spinner solto. */
export function Esqueleto({ className, ...resto }: ComponentProps<"div">) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-sm bg-superficie-2", className)} {...resto} />;
}
