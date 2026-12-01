import type { Metadata } from "next";
import { LogoLaminas } from "@/components/girax/logo/laminas";

export const metadata: Metadata = { title: "G de lâminas | Girax", robots: { index: false, follow: false } };

export default function PaginaDoLogoG() {
  return (
    <main className="mx-auto flex max-w-[1000px] flex-col gap-4 px-3 py-5">
      <h1 className="font-display text-[48px] leading-[48px] font-extrabold">G de lâminas</h1>
      <p className="max-w-[60ch] text-tinta-muda">O G é a moldura e IRAX vive dentro da boca dele, em lâminas inclinadas. Lê-se GIRAX de uma vez.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {(["claro", "escuro"] as const).map((tema) => (
          <div key={tema} data-tema={tema} className="painel flex min-h-[220px] flex-col justify-between gap-4 bg-superficie p-4 text-tinta [--chanfro:22px]">
            <LogoLaminas className="w-[360px]" titulo="Girax" />
            <LogoLaminas tom="ouro" className="w-[200px]" />
            <div className="flex items-end gap-4">
              {[48, 80, 120].map((w) => (
                <span key={w} className="block" style={{ width: w }}>
                  <LogoLaminas className="w-full" />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
