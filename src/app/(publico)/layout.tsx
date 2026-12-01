import type { ReactNode } from "react";
import { Hodometro } from "@/components/girax/hodometro";
import { MarcaComNome } from "@/components/girax/marca";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";

const PROVAS: readonly { icone: NomeDeIcone; texto: string }[] = [
  { icone: "moedas", texto: "Vê, em reais, o dinheiro que ficou sem aprovação" },
  { icone: "whatsapp", texto: "Chama o cliente certo, na hora certa, pelo WhatsApp" },
  { icone: "escudo", texto: "Só conta como receita o que o cliente aprova e paga" },
];

/** Moldura das telas de entrada: a marca e a promessa à esquerda, o formulário à direita. */
export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-[1184px] flex-1 gap-4 px-2 py-3 md:px-4 md:py-4 lg:grid-cols-12 lg:gap-6 lg:px-5">
      <div className="flex flex-col justify-between gap-4 lg:col-span-7">
        <MarcaComNome />
        <div className="hidden lg:block">
          <section
            data-tema="escuro"
            aria-label="Exemplo do que a Girax mostra"
            className="instrumentos px-4 pt-3 pb-5"
          >
            <p className="flex items-center gap-1 text-tinta-muda">
              <Icone nome="cofre" className="text-acento-texto" />
              Dinheiro parado numa oficina de exemplo
            </p>
            <Hodometro valor={2515550} max={96} className="my-2" />
            <p className="text-rotulo text-tinta-fraca">Dados de exemplo, fictícios.</p>
          </section>
          <h1 className="metrica texto-prata mt-4 max-w-[16ch]" style={{ fontSize: 56, lineHeight: "56px" }}>
            Todo carro carrega dinheiro ainda não cobrado
          </h1>
          <ul className="mt-3 flex max-w-[52ch] flex-col gap-1">
            {PROVAS.map((p) => (
              <li key={p.icone} className="flex items-center gap-1 text-tinta-muda">
                <span className="vidro grid size-5 shrink-0 place-items-center rounded-sm text-acento-texto">
                  <Icone nome={p.icone} />
                </span>
                {p.texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden text-rotulo text-tinta-fraca lg:block">Infraestrutura de receita para o aftermarket automotivo</p>
      </div>
      <div className="min-w-0 lg:col-span-5 lg:self-center">{children}</div>
    </main>
  );
}
