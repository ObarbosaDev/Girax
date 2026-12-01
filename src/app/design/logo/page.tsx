import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PalavraMinuscula, PalavraMinusculaChanfrada, PalavraVelocidade, SimboloBloco, SimboloMovimento, SimboloVelocidade, type VarianteDeVelocidade, SimboloMovimentoV2, type TomDoBloco } from "@/components/girax/logo/familia-bloco";
import { PalavraGirax } from "@/components/girax/logo/palavra";
import {
  SimboloDisco,
  SimboloGiro,
  SimboloGPainel,
  SimboloPlaca,
  SimboloXPonteiro,
} from "@/components/girax/logo/simbolos";

export const metadata: Metadata = {
  title: "Direções de logo | Girax",
  robots: { index: false, follow: false },
};

/** Marca + palavra lado a lado, no tamanho de cabeçalho. */
function Composicao({ simbolo, agulha = false }: { simbolo: ReactNode; agulha?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="block shrink-0" style={{ width: 64, height: 64 }}>
        {simbolo}
      </span>
      <PalavraGirax agulha={agulha} className="w-[190px]" titulo="Girax" />
    </div>
  );
}

function Escalas({ simbolo }: { simbolo: (c: string) => ReactNode }) {
  return (
    <div className="flex items-end gap-3">
      {[16, 24, 32, 48, 72].map((t) => (
        <div key={t} className="flex flex-col items-center gap-[4px]">
          <span className="block" style={{ width: t, height: t }}>
            {simbolo("")}
          </span>
          <span className="numeral text-[11px] text-tinta-fraca">{t}</span>
        </div>
      ))}
    </div>
  );
}

function Conceito({
  numero,
  nome,
  ideia,
  simbolo,
  agulha,
  soSimbolo = false,
}: {
  numero: string;
  nome: string;
  ideia: string;
  simbolo: (c: string) => ReactNode;
  agulha?: boolean;
  soSimbolo?: boolean;
}) {
  return (
    <section className="flex flex-col gap-2" aria-label={nome}>
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">{numero}</span> {nome}
        </h2>
        <p className="max-w-[70ch] text-tinta-muda">{ideia}</p>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div data-tema="claro" className="painel flex min-h-[170px] flex-col justify-between gap-3 bg-superficie p-3 text-tinta [--chanfro:22px]">
          {soSimbolo ? <div className="w-[260px]">{simbolo("")}</div> : <Composicao simbolo={simbolo("")} agulha={agulha} />}
          <Escalas simbolo={simbolo} />
        </div>
        <div data-tema="escuro" className="painel flex min-h-[170px] flex-col justify-between gap-3 bg-superficie p-3 text-tinta [--chanfro:22px]">
          {soSimbolo ? <div className="w-[260px]">{simbolo("")}</div> : <Composicao simbolo={simbolo("")} agulha={agulha} />}
          <Escalas simbolo={simbolo} />
        </div>
      </div>
    </section>
  );
}


function CompBloco({ tom }: { tom: TomDoBloco }) {
  return (
    <div className="flex items-center gap-2">
      <span className="block shrink-0" style={{ width: 72, height: 72 }}>
        <SimboloBloco tom={tom} />
      </span>
      <PalavraMinuscula className="w-[168px]" titulo="girax" corDoPingo={tom === "prata" ? "#b8932f" : "#d4af37"} />
    </div>
  );
}

function FamiliaBloco() {
  const tons: { tom: TomDoBloco; nome: string }[] = [
    { tom: "grafite", nome: "Grafite (principal)" },
    { tom: "ouro", nome: "Ouro" },
    { tom: "prata", nome: "Prata" },
  ];
  return (
    <section className="flex flex-col gap-2" aria-label="Família bloco">
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">6</span> Bloco, na linha do AgendFix
        </h2>
        <p className="max-w-[72ch] text-tinta-muda">
          A estrutura do seu logo do AgendFix, adaptada às regras do Girax: bloco sólido (com o canto cortado da tecla, em vez do arredondado), G de traço
          grosso e pontas redondas, um único ponto dourado no canto, e o nome em minúsculas no mesmo traço. Cor chapada, sem degradê.
        </p>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        {tons.map(({ tom, nome }) => (
          <figure key={tom} className="flex flex-col gap-1">
            <div data-tema="claro" className="painel flex min-h-[120px] items-center bg-superficie p-3 text-tinta [--chanfro:18px]">
              <CompBloco tom={tom} />
            </div>
            <div data-tema="escuro" className="painel flex min-h-[120px] items-center bg-superficie p-3 text-tinta [--chanfro:18px]">
              <CompBloco tom={tom} />
            </div>
            <div className="flex items-end gap-3 px-1">
              {[16, 24, 32, 48].map((t) => (
                <span key={t} className="block" style={{ width: t, height: t }}>
                  <SimboloBloco tom={tom} />
                </span>
              ))}
              <figcaption className="ml-auto text-rotulo font-semibold text-tinta-muda">{nome}</figcaption>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}


function OpcaoDeNome({ rotulo, nota, children }: { rotulo: string; nota: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col gap-1">
      <div data-tema="claro" className="painel flex min-h-[130px] items-center bg-superficie px-3 py-2 text-tinta [--chanfro:18px]">
        {children}
      </div>
      <div data-tema="escuro" className="painel flex min-h-[130px] items-center bg-superficie px-3 py-2 text-tinta [--chanfro:18px]">
        {children}
      </div>
      <figcaption className="px-1">
        <span className="font-semibold text-tinta">{rotulo}</span>
        <span className="block text-rotulo font-normal text-tinta-fraca">{nota}</span>
      </figcaption>
    </figure>
  );
}

/** Big Shoulders em minúsculas, com ı sem pingo e o pingo quadrado dourado por cima. */
function NomeEmBigShoulders() {
  return (
    <span className="font-display text-[84px] leading-[84px] font-extrabold tracking-[0.01em]">
      g
      <span className="relative inline-block">
        ı<span className="absolute -top-[2px] left-1/2 size-[14px] -translate-x-1/2 bg-acento" style={{ width: 14, height: 14 }} />
      </span>
      rax
    </span>
  );
}

function OpcoesDeNome() {
  return (
    <section className="flex flex-col gap-2" aria-label="Nome">
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">7</span> O nome: três jeitos
        </h2>
        <p className="max-w-[72ch] text-tinta-muda">
          O nome da direção 6 é um traço uniforme de pontas redondas: limpo, mas genérico, de qualquer aplicativo. Estas duas alternativas trazem a
          linguagem do Girax para a própria letra.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <OpcaoDeNome rotulo="A. Traço redondo (o atual)" nota="Amigável e neutro. Não diz nada sobre o Girax.">
          <PalavraMinuscula className="w-[200px]" titulo="girax" />
        </OpcaoDeNome>
        <OpcaoDeNome rotulo="B. Chanfrado" nota="Curvas viram octógonos, pontas cortadas retas, pingo quadrado e o x com o ponteiro dourado. Mesma forma da tecla do painel.">
          <PalavraMinusculaChanfrada className="w-[200px]" titulo="girax" />
        </OpcaoDeNome>
        <OpcaoDeNome rotulo="C. Big Shoulders" nota="A fonte condensada dos títulos do app, em minúsculas, com o pingo dourado. Forte, industrial e coerente com as telas.">
          <NomeEmBigShoulders />
        </OpcaoDeNome>
      </div>
    </section>
  );
}


function Movimento() {
  return (
    <section className="flex flex-col gap-2" aria-label="Movimento">
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">8</span> G em movimento
        </h2>
        <p className="max-w-[72ch] text-tinta-muda">
          O G chanfrado inclinado, como se corresse, cortado por frestas finas de peça aerodinâmica, com o ponteiro dourado cruzando a abertura.
          Desenho próprio: a ideia é velocidade, não a forma de nenhuma marca existente.
        </p>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {(["claro", "escuro"] as const).map((tema) => (
          <div key={tema} data-tema={tema} className="painel flex min-h-[200px] flex-col justify-between gap-3 bg-superficie p-3 text-tinta [--chanfro:22px]">
            <div className="flex items-center gap-3">
              <span className="block shrink-0" style={{ width: 96, height: 96 }}>
                <SimboloMovimento id={`mov-${tema}`} />
              </span>
              <span className="font-display text-[84px] leading-[84px] font-extrabold tracking-[0.01em] italic">girax</span>
            </div>
            <div className="flex items-end gap-3">
              {[16, 24, 32, 48, 72].map((t) => (
                <span key={t} className="block" style={{ width: t, height: t }}>
                  <SimboloMovimento id={`mov-${tema}-${t}`} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}


function MovimentoV2() {
  return (
    <section className="flex flex-col gap-2" aria-label="Movimento 2">
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">9</span> G em movimento, versão 2
        </h2>
        <p className="max-w-[72ch] text-tinta-muda">
          O topo não fecha e segue em fuga, com corte inclinado. As frestas só cortam as barras de cima e de baixo. O ponteiro dourado virou a barra do G: uma
          cunha que aponta para o centro do mostrador. O nome usa o mesmo ângulo de 14 graus do símbolo, em vez de itálico falso. No ícone pequeno entra a
          versão simples, sem frestas.
        </p>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {(["claro", "escuro"] as const).map((tema) => (
          <div key={tema} data-tema={tema} className="painel flex min-h-[220px] flex-col justify-between gap-3 bg-superficie p-3 text-tinta [--chanfro:22px]">
            <div className="flex items-center gap-3">
              <span className="block shrink-0" style={{ width: 104, height: 104 }}>
                <SimboloMovimentoV2 id={`m2-${tema}`} />
              </span>
              <span className="inline-block -skew-x-[14deg] font-display text-[84px] leading-[84px] font-extrabold tracking-[0.01em]">girax</span>
            </div>
            <div className="flex items-end gap-3">
              {[16, 24].map((t) => (
                <span key={t} className="block" style={{ width: t, height: t }}>
                  <SimboloMovimentoV2 simples id={`m2s-${tema}-${t}`} />
                </span>
              ))}
              {[32, 48, 72].map((t) => (
                <span key={t} className="block" style={{ width: t, height: t }}>
                  <SimboloMovimentoV2 id={`m2-${tema}-${t}`} />
                </span>
              ))}
              <span className="ml-auto text-rotulo font-normal text-tinta-fraca">16 e 24 px: versão simples</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}


function Velocidade() {
  const variantes: { v: VarianteDeVelocidade; nome: string; nota: string }[] = [
    { v: "lamina", nome: "10A. Lâmina", nota: "Só o G inclinado, topo em ponta e duas frestas. O mais limpo." },
    { v: "faixa", nome: "10B. Faixa", nota: "O mesmo G com uma fresta dourada, como a faixa de um carro de corrida." },
    { v: "bloco", nome: "10C. Bloco inclinado", nota: "O G num bloco em paralelogramo, para ícone de aplicativo e aba." },
  ];
  return (
    <section className="flex flex-col gap-2" aria-label="Velocidade">
      <div className="border-b-[3px] border-tinta pb-1">
        <h2 className="font-display text-[34px] leading-[36px] font-extrabold">
          <span className="text-acento-texto">10</span> Velocidade
        </h2>
        <p className="max-w-[72ch] text-tinta-muda">
          Sem ponteiro. Letra inclinada, quinas afiadas e frestas de peça aerodinâmica, e o nome na mesma inclinação do símbolo.
          Desenho próprio, pensado para parecer rápido sem imitar marca nenhuma.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {variantes.map(({ v, nome, nota }) => (
          <figure key={v} className="flex flex-col gap-1">
            {(["claro", "escuro"] as const).map((tema) => (
              <div key={tema} data-tema={tema} className="painel flex min-h-[150px] flex-col justify-between gap-2 bg-superficie p-3 text-tinta [--chanfro:18px]">
                <div className="flex items-center gap-2">
                  <span className="block shrink-0" style={{ width: 84, height: 70 }}>
                    <SimboloVelocidade variante={v} id={`vel-${v}-${tema}`} />
                  </span>
                  <PalavraVelocidade className="w-[170px]" titulo="GIRAX" />
                </div>
                <div className="flex items-end gap-2">
                  {[16, 24, 32, 48].map((t) => (
                    <span key={t} className="block" style={{ width: t * 1.2, height: t }}>
                      <SimboloVelocidade variante={v} id={`vel-${v}-${tema}-${t}`} />
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <figcaption className="px-1">
              <span className="font-semibold text-tinta">{nome}</span>
              <span className="block text-rotulo font-normal text-tinta-fraca">{nota}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function PaginaDeLogos() {
  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-5 px-3 py-5">
      <header>
        <h1 className="font-display text-[56px] leading-[56px] font-extrabold">Seis direções de logo</h1>
        <p className="mt-1 max-w-[64ch] text-tinta-muda">
          As letras de GIRAX são desenhadas por código, com traço uniforme e cantos chanfrados. Cada direção muda a ideia do símbolo. Veja em fundo
          claro e escuro e em tamanho de ícone de aba (16 px).
        </p>
      </header>

      <Conceito
        numero="1"
        nome="G de painel"
        ideia="O G de cantos chanfrados, como uma peça estampada, com o ponteiro dourado cruzando a abertura. Direto, forte e legível pequeno."
        simbolo={(c) => <SimboloGPainel className={c} />}
      />
      <Conceito
        numero="2"
        nome="Giro"
        ideia="O G é a escala de um mostrador: 270 graus de marcas e o ponteiro dourado saindo do centro. Gira, mede, e é o nome da marca."
        simbolo={(c) => <SimboloGiro className={c} />}
      />
      <Conceito
        numero="3"
        nome="Disco"
        ideia="O G é um disco de freio, com furos de ventilação e cubo, e a barra do G em dourado. Peça de verdade, do mundo da oficina."
        simbolo={(c) => <SimboloDisco className={c} />}
      />
      <Conceito
        numero="4"
        nome="Placa"
        ideia="GIRAX estampado como uma placa de veículo, com o selo dourado do ponteiro no lugar da bandeira. A marca que parece o objeto central do negócio."
        simbolo={(c) => <SimboloPlaca className={c} />}
        soSimbolo
      />
      <Conceito
        numero="5"
        nome="X ponteiro"
        ideia="A tecla de canto cortado do painel com um X, onde uma diagonal é o ponteiro dourado. No logotipo, o mesmo ponteiro cruza o X da palavra."
        simbolo={(c) => <SimboloXPonteiro className={c} />}
        agulha
      />
      <FamiliaBloco />
      <OpcoesDeNome />
      <Movimento />
      <Velocidade />
      <MovimentoV2 />
    </main>
  );
}
