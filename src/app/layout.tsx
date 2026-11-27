import type { Metadata } from "next";
import { Big_Shoulders, IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";

// Famílias definidas em DESIGN.md, seção 3. Nenhuma sans-serif de sistema entra no fallback.
const display = Big_Shoulders({
  variable: "--fonte-display",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  fallback: ["serif"],
});

const corpo = Source_Serif_4({
  variable: "--fonte-corpo",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const mono = IBM_Plex_Mono({
  variable: "--fonte-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  fallback: ["monospace"],
});

export const metadata: Metadata = {
  title: "Girax",
  description: "Infraestrutura de receita para o aftermarket automotivo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${corpo.variable} ${mono.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
