import type { Metadata } from "next";
import { Big_Shoulders, Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./instrumentos.css";

// Famílias definidas em DESIGN.md, seção 3. Nenhuma sans-serif de sistema entra no fallback.
const display = Big_Shoulders({
  variable: "--fonte-display",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  fallback: ["sans-serif"],
});

const interface_ = Instrument_Sans({
  variable: "--fonte-ui",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  fallback: ["sans-serif"],
});

export const metadata: Metadata = {
  title: "Girax",
  description: "Infraestrutura de receita para o aftermarket automotivo.",
};

/** Aplica o tema salvo antes da primeira pintura, para a página não piscar. O padrão é o escuro. */
const SCRIPT_DO_TEMA = `try{var t=localStorage.getItem("girax-tema");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-tema="escuro"
      suppressHydrationWarning
      className={`${display.variable} ${interface_.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_DO_TEMA }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
