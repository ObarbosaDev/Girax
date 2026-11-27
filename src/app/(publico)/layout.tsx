import type { ReactNode } from "react";
import { MarcaComNome } from "@/components/girax/marca";

/** Moldura das telas de entrada: a marca e a tese à esquerda, o formulário à direita. */
export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-[1184px] flex-1 gap-6 px-2 py-3 md:px-4 md:py-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
      <div className="flex flex-col justify-between gap-6 lg:col-span-7">
        <MarcaComNome />
        <div className="hidden lg:block">
          <h1 className="metrica max-w-[14ch] uppercase text-tinta">Todo carro carrega dinheiro ainda não cobrado</h1>
          <p className="mt-3 max-w-[44ch] text-tinta-muda">
            A Girax mostra, em reais, onde esse dinheiro escapa entre o diagnóstico e o pagamento, e ajuda a trazê-lo
            de volta.
          </p>
        </div>
        <p className="rotulo hidden text-tinta-fraca lg:block">Infraestrutura de receita para o aftermarket automotivo</p>
      </div>
      <div className="min-w-0 lg:col-span-5 lg:self-center">{children}</div>
    </main>
  );
}
