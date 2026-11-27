import type { Metadata } from "next";
import { Galeria } from "./galeria";

export const metadata: Metadata = {
  title: "Sistema de design · Girax",
  description: "Referência viva dos componentes da Girax.",
  // Página interna de referência: fora dos buscadores.
  robots: { index: false, follow: false },
};

export default function PaginaDeDesign() {
  return <Galeria />;
}
