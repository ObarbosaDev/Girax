import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AlternarTema } from "@/components/girax/alternar-tema";
import { Dinheiro } from "@/components/girax/dinheiro";
import { Hodometro } from "@/components/girax/hodometro";
import { MarcaComNome } from "@/components/girax/marca";
import { Placa } from "@/components/girax/placa";
import { BotaoLink } from "@/components/ui/button";
import { Icone, type NomeDeIcone } from "@/components/ui/icone";
import { ComParallax } from "@/components/landing/parallax";
import { FraseQueSeAcende } from "@/components/landing/frase-que-se-acende";

export const metadata: Metadata = {
  title: "Girax | Descubra quanto dinheiro está parado na sua oficina",
  description:
    "A Girax lê o CSV do sistema da sua oficina e mostra, em reais, o que ficou sem aprovação e quais clientes passaram da hora de voltar.",
};

const CONTAINER = "mx-auto w-full max-w-[1184px] px-2 md:px-4 lg:px-5";

/** Seção da página: filete em cima, título à esquerda e o conteúdo à direita. */
function Secao({
  id,
  titulo,
  apoio,
  children,
}: {
  id: string;
  titulo: string;
  apoio?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="border-t border-linha py-6 md:py-10">
      <div className={`${CONTAINER} grid gap-4 lg:grid-cols-12 lg:gap-8`}>
        <div className="lg:col-span-5">
          <h2 className="max-w-[18ch] text-[32px] leading-[36px] font-semibold text-tinta md:text-[40px] md:leading-[44px]">
            {titulo}
          </h2>
          {apoio ? <p className="mt-2 max-w-[44ch] text-tinta-muda">{apoio}</p> : null}
        </div>
        <div className="min-w-0 lg:col-span-7">{children}</div>
      </div>
    </section>
  );
}

const PROBLEMAS: readonly { icone: NomeDeIcone; titulo: string; texto: string }[] = [
  { icone: "recibo", titulo: "Orçamento enviado e nunca aprovado", texto: "Ninguém volta a chamar o cliente." },
  { icone: "relogio", titulo: "Revisão vencida", texto: "O carro passou da hora de voltar, e o cliente nem lembra." },
  { icone: "engrenagem", titulo: "Peça comprada mais cara", texto: "Sem comparar fornecedor, a margem some." },
  { icone: "chave", titulo: "Retrabalho e garantia", texto: "Consomem margem sem ninguém medir a taxa." },
  { icone: "moedas", titulo: "Desconto dado caso a caso", texto: "Cada consultor decide de um jeito." },
  { icone: "carro-lado", titulo: "Serviço visto e não oferecido", texto: "O defeito apareceu no diagnóstico e ficou por isso mesmo." },
];

const PASSOS: readonly { icone: NomeDeIcone; titulo: string; texto: string; pronto: boolean }[] = [
  {
    icone: "arquivo",
    titulo: "Exporte o CSV do seu sistema",
    texto: "Orçamentos com data, placa, valor e status. Qualquer sistema serve, e o arquivo não sai do seu computador.",
    pronto: true,
  },
  {
    icone: "cofre",
    titulo: "Veja o dinheiro detectado",
    texto: "Em segundos, em reais: o que ficou sem aprovação e quais clientes passaram da hora de voltar.",
    pronto: true,
  },
  {
    icone: "whatsapp",
    titulo: "Chame o cliente pelo WhatsApp",
    texto: "Uma mensagem pronta, com o orçamento, para quem tem telefone cadastrado.",
    pronto: false,
  },
  {
    icone: "alta",
    titulo: "Acompanhe até o caixa",
    texto: "O funil vai de detectado a realizado, e só o realizado conta como receita.",
    pronto: false,
  },
];

const FUNIL: readonly { icone: NomeDeIcone; rotulo: string; centavos: number; realizado?: boolean }[] = [
  { icone: "busca", rotulo: "Detectado", centavos: 4_280_000 },
  { icone: "whatsapp", rotulo: "Qualificado", centavos: 2_960_000 },
  { icone: "chave", rotulo: "Trabalhado", centavos: 1_820_000 },
  { icone: "recibo", rotulo: "Aprovado", centavos: 940_000 },
  { icone: "cofre", rotulo: "Realizado", centavos: 810_000, realizado: true },
];

const PECAS: readonly { icone: NomeDeIcone; rotulo: string }[] = [
  { icone: "disco", rotulo: "Freios" },
  { icone: "pneu", rotulo: "Pneus" },
  { icone: "amortecedor", rotulo: "Suspensão" },
  { icone: "gota", rotulo: "Óleo" },
  { icone: "filtro", rotulo: "Filtros" },
  { icone: "bateria", rotulo: "Bateria" },
  { icone: "vela", rotulo: "Ignição" },
  { icone: "pistao", rotulo: "Motor" },
  { icone: "correia", rotulo: "Correias" },
  { icone: "engrenagem", rotulo: "Embreagem" },
  { icone: "escapamento", rotulo: "Escapamento" },
  { icone: "chave", rotulo: "Revisão" },
];

export default function Inicio() {
  return (
    <div className="flex-1">
      {/* Navegação */}
      <header className="border-b border-linha">
        <div className={`${CONTAINER} flex items-center justify-between gap-2 py-2`}>
          <MarcaComNome />
          <nav aria-label="Seções" className="hidden items-center gap-3 md:flex">
            {[
              ["#problema", "O problema"],
              ["#como-funciona", "Como funciona"],
              ["#placas", "Placas e peças"],
            ].map(([href, rotulo]) => (
              <a key={href} href={href} className="text-tinta-muda hover:text-tinta">
                {rotulo}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <AlternarTema className="hidden sm:inline-flex" />
            <BotaoLink href="/entrar" variante="secundario" tamanho="pequeno">
              Entrar
            </BotaoLink>
            <BotaoLink href="/diagnostico" tamanho="pequeno" className="hidden sm:inline-flex">
              Diagnóstico grátis
            </BotaoLink>
          </div>
        </div>
      </header>

      {/* Abertura */}
      <section className={`${CONTAINER} grid items-center gap-5 py-6 md:py-10 lg:grid-cols-12 lg:gap-8`}>
        <div className="lg:col-span-6">
          <h1 className="font-display text-[52px] leading-[52px] font-extrabold text-tinta md:text-[88px] md:leading-[88px]">
            Todo carro carrega dinheiro ainda não cobrado
          </h1>
          <p className="mt-3 max-w-[48ch] text-[17px] leading-[28px] text-tinta-muda">
            A Girax lê o CSV do sistema da sua oficina e mostra, em reais, o que ficou sem aprovação e quais clientes
            passaram da hora de voltar. Sem trocar de sistema.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <BotaoLink href="/diagnostico">
              Ver quanto dinheiro está parado
            </BotaoLink>
            <BotaoLink href="/cadastrar" variante="secundario">
              Criar conta
            </BotaoLink>
          </div>
          <p className="mt-2 max-w-[48ch] text-rotulo font-normal text-tinta-fraca">
            O arquivo é lido no seu computador e não é enviado a ninguém.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <ComParallax>
            <section
              data-tema="escuro"
              aria-label="Exemplo do painel da Girax"
              className="instrumentos px-3 pt-3 pb-3 md:px-4 md:pt-4"
            >
              <p className="text-tinta-muda">Dinheiro parado numa oficina de exemplo</p>
              <Hodometro valor={2_515_550} max={92} className="my-2" />
              <ul>
                <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-linha py-2">
                  <Placa valor="LZX3C45" tamanho="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">Transportadora Irmãos Albuquerque</p>
                    <p className="flex items-center gap-1 text-rotulo text-tinta-fraca">
                      <Icone nome="disco" className="size-[14px]" />
                      Freios e pneus de 3 veículos
                    </p>
                  </div>
                  <Dinheiro centavos={675_000} className="font-semibold" />
                </li>
                <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-linha py-2">
                  <Placa valor="RTY7U89" tamanho="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">Ana Paula Ferreira</p>
                    <p className="flex items-center gap-1 text-rotulo text-tinta-fraca">
                      <Icone nome="amortecedor" className="size-[14px]" />
                      Suspensão dianteira completa
                    </p>
                  </div>
                  <Dinheiro centavos={480_000} className="font-semibold" />
                </li>
                <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-linha py-2">
                  <Placa valor="KLM8590" tamanho="sm" local="VITÓRIA - ES" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">Beatriz Gomes</p>
                    <p className="flex items-center gap-1 text-rotulo text-tinta-fraca">
                      <Icone nome="amortecedor" className="size-[14px]" />
                      Suspensão, recusada no mesmo dia do óleo
                    </p>
                  </div>
                  <Dinheiro centavos={278_000} className="font-semibold" />
                </li>
              </ul>
              <p className="mt-1 text-rotulo font-normal text-tinta-fraca">Dados de exemplo, fictícios.</p>
            </section>
          </ComParallax>
        </div>
      </section>

      {/* O problema */}
      <Secao
        id="problema"
        titulo="Seis lugares onde o dinheiro de uma oficina escapa"
        apoio="Hoje a Girax mede os dois primeiros. Margem e retrabalho vêm em seguida."
      >
        <ul>
          {PROBLEMAS.map((p) => (
            <li key={p.titulo} className="grid grid-cols-[auto_1fr] items-start gap-2 border-t border-linha py-2 first:border-t-0">
              <Icone nome={p.icone} className="mt-[2px] size-[26px] text-acento-texto" />
              <div>
                <p className="font-semibold text-tinta">{p.titulo}</p>
                <p className="text-tinta-muda">{p.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </Secao>

      {/* A ideia central, que se acende ao rolar */}
      <section className="border-t border-linha py-8 md:py-14">
        <div className={CONTAINER}>
          <FraseQueSeAcende
            texto="Detectado não é recebido. Para a Girax, só conta como receita o dinheiro que o cliente aprovou e pagou."
            className="max-w-[24ch] font-display text-[44px] leading-[46px] font-extrabold text-tinta md:text-[72px] md:leading-[74px]"
          />
        </div>
      </section>

      {/* Como funciona */}
      <Secao id="como-funciona" titulo="Como funciona" apoio="Dois passos já funcionam hoje. Os outros dois estão em desenvolvimento.">
        <ol>
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="grid grid-cols-[auto_1fr] items-start gap-3 border-t border-linha py-3 first:border-t-0">
              <span className="font-display text-[48px] leading-[48px] font-extrabold text-tinta-fraca">{i + 1}</span>
              <div>
                <p className="flex flex-wrap items-center gap-1 font-display text-[28px] leading-[28px] font-extrabold text-tinta">
                  <Icone nome={p.icone} className="text-acento-texto" />
                  {p.titulo}
                  {p.pronto ? null : <span className="text-rotulo font-medium text-tinta-fraca">em desenvolvimento</span>}
                </p>
                <p className="mt-[2px] max-w-[52ch] text-tinta-muda">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Secao>

      {/* Números sem enfeite */}
      <Secao
        id="honestidade"
        titulo="Cada etapa é menor que a anterior"
        apoio="O funil da Girax não infla o resultado: o valor detectado nunca é somado ao realizado."
      >
        <div className="flex flex-col gap-3">
          {FUNIL.map((f) => (
            <div key={f.rotulo}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-tinta-muda">
                  <Icone nome={f.icone} className={f.realizado ? "text-acento-texto" : "text-tinta-fraca"} />
                  {f.rotulo}
                </span>
                <Dinheiro centavos={f.centavos} className={f.realizado ? "font-semibold text-acento-texto" : "font-semibold"} />
              </div>
              <div className="h-[12px] bg-superficie-3">
                <div
                  className={`h-full ${f.realizado ? "bg-acento" : "bg-tinta-fraca"}`}
                  style={{ width: `${(f.centavos / FUNIL[0].centavos) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <p className="text-rotulo font-normal text-tinta-fraca">Exemplo de um mês de uma oficina de médio porte. Dados fictícios.</p>
        </div>
      </Secao>

      {/* Placas e peças */}
      <Secao
        id="placas"
        titulo="Feita para o chão da oficina"
        apoio="A Girax reconhece o padrão da placa pelo quinto caractere e desenha cada uma como ela é. E cada serviço leva o ícone da sua peça."
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <Placa valor="ABC1D23" tamanho="lg" />
              <p className="mt-1 text-rotulo text-tinta-fraca">Mercosul</p>
            </div>
            <div>
              <Placa valor="ABC1234" tamanho="lg" local="VITÓRIA - ES" />
              <p className="mt-1 text-rotulo text-tinta-fraca">Prata, a antiga</p>
            </div>
          </div>
          <ul className="grid grid-cols-3 sm:grid-cols-4">
            {PECAS.map((p) => (
              <li key={p.rotulo} className="flex items-center gap-1 border-t border-linha py-2 text-tinta-muda">
                <Icone nome={p.icone} className="size-[26px] text-acento-texto" />
                {p.rotulo}
              </li>
            ))}
          </ul>
        </div>
      </Secao>

      {/* Chamada final */}
      <section className="border-t border-linha py-8 md:py-14">
        <div className={`${CONTAINER} flex flex-col items-start gap-3`}>
          <h2 className="max-w-[20ch] font-display text-[44px] leading-[46px] font-extrabold text-tinta md:text-[72px] md:leading-[74px]">
            Descubra quanto dinheiro está parado na sua oficina
          </h2>
          <div className="flex flex-wrap gap-2">
            <BotaoLink href="/diagnostico">
              Ver meu diagnóstico grátis
            </BotaoLink>
            <BotaoLink href="/cadastrar" variante="secundario">
              Criar conta
            </BotaoLink>
          </div>
          <p className="text-rotulo font-normal text-tinta-fraca">Leva alguns segundos. O arquivo não sai do seu computador.</p>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="border-t border-linha py-4">
        <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-2`}>
          <MarcaComNome />
          <p className="text-rotulo font-normal text-tinta-fraca">Infraestrutura de receita para o aftermarket automotivo</p>
          <nav aria-label="Conta" className="flex gap-3">
            <a href="/entrar" className="text-tinta-muda hover:text-tinta">
              Entrar
            </a>
            <a href="/cadastrar" className="text-tinta-muda hover:text-tinta">
              Criar conta
            </a>
            <a href="/diagnostico" className="text-tinta-muda hover:text-tinta">
              Diagnóstico
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
