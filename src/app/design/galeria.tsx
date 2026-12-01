"use client";

import { useState, type ReactNode } from "react";
import { Aviso } from "@/components/ui/alert";
import { Selo } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { AcoesDoCartao, Cartao, CorpoDoCartao, TituloDoCartao } from "@/components/ui/card";
import { CaixaDeMarcar } from "@/components/ui/checkbox";
import { Campo } from "@/components/ui/field";
import { AreaDeTexto, Entrada } from "@/components/ui/input";
import { Selecao } from "@/components/ui/select";
import { Esqueleto } from "@/components/ui/skeleton";
import {
  CabecalhoDaTabela,
  CelulaDaTabela,
  CorpoDaTabela,
  LinhaDaTabela,
  Tabela,
  TituloDeColuna,
} from "@/components/ui/table";
import { Dinheiro } from "@/components/girax/dinheiro";
import { EstadoErro, EstadoVazio } from "@/components/girax/estados";
import { Metrica } from "@/components/girax/metrica";

/** Uma seção da referência: rótulo e explicação à esquerda, exemplos à direita. */
function Secao({
  id,
  rotulo,
  descricao,
  children,
}: {
  id: string;
  rotulo: string;
  descricao: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="grid gap-3 border-t border-linha pt-4 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-3">
        <h2 className="rotulo text-tinta">{rotulo}</h2>
        <p className="mt-1 text-tinta-muda">{descricao}</p>
      </div>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </section>
  );
}

/** Legenda técnica de um exemplo. */
const Nota = ({ children }: { children: ReactNode }) => <p className="rotulo mb-1 text-tinta-fraca">{children}</p>;

const CORES: readonly (readonly [string, string])[] = [
  ["--fundo", "bg-fundo"],
  ["--superficie", "bg-superficie"],
  ["--superficie-2", "bg-superficie-2"],
  ["--tinta", "bg-tinta"],
  ["--tinta-muda", "bg-tinta-muda"],
  ["--tinta-fraca", "bg-tinta-fraca"],
  ["--linha", "bg-linha"],
  ["--linha-controle", "bg-linha-controle"],
  ["--acento", "bg-acento"],
  ["--acento-texto", "bg-acento-texto"],
  ["--acento-suave", "bg-acento-suave"],
  ["--bom", "bg-bom"],
  ["--ruim", "bg-ruim"],
];

const INDICE = [
  ["tipografia", "Tipografia"],
  ["cor", "Cor"],
  ["botoes", "Botões"],
  ["selos", "Selos"],
  ["campos", "Campos"],
  ["cartao", "Cartão"],
  ["avisos", "Avisos"],
  ["dados", "Dados"],
  ["estados", "Estados"],
] as const;

export function Galeria() {
  const [tentativas, setTentativas] = useState(0);

  return (
    <main className="mx-auto flex w-full max-w-[1184px] flex-1 flex-col gap-6 px-2 py-3 md:gap-8 md:px-4 md:py-6 lg:px-8">
      <header>
        <p className="rotulo text-tinta-muda">Girax · sistema de design</p>
        <h1 className="metrica mt-2 uppercase text-tinta">Componentes</h1>
        <p className="mt-2 max-w-[60ch] text-tinta-muda">
          Referência viva: tudo o que aparece aqui é o componente real do produto, no tema atual. Troque entre claro e
          escuro no sistema para ver os dois. As regras estão em <span className="text-tinta">DESIGN.md</span>.
        </p>
        <nav aria-label="Seções" className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
          {INDICE.map(([id, nome]) => (
            <a key={id} href={`#${id}`} className="rotulo text-acento-texto underline-offset-4 hover:underline">
              {nome}
            </a>
          ))}
        </nav>
      </header>

      <Secao
        id="tipografia"
        rotulo="Tipografia"
        descricao="Três famílias e quatro níveis. Títulos e números só em peso 200 ou 800."
      >
        <div className="flex flex-col gap-4">
          <div>
            <Nota>Display · Big Shoulders 800 · até 144/144</Nota>
            <p className="display text-tinta">Girax</p>
          </div>
          <div>
            <Nota>Métrica · Big Shoulders 800 · 48/48</Nota>
            <p className="metrica text-tinta">R$ 25.155,50</p>
          </div>
          <div>
            <Nota>Corpo · Source Serif 4 400 · 16/24</Nota>
            <p className="max-w-[56ch]">
              Todo carro que entra numa operação automotiva carrega, junto com o motor, uma quantia que ainda não foi
              cobrada. Existimos para que essa quantia nunca mais escape.
            </p>
          </div>
          <div>
            <Nota>Rótulo · IBM Plex Mono 500 · 12/16</Nota>
            <p className="rotulo text-tinta">Orçamentos perdidos · 9 orçamentos</p>
          </div>
        </div>
      </Secao>

      <Secao id="cor" rotulo="Cor" descricao="Grafite dominante, um acento âmbar. Contrastes medidos no DESIGN.md.">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {CORES.map(([nome, classe]) => (
            <li key={nome}>
              <div className={`h-6 rounded-sm border border-linha ${classe}`} />
              <p className="rotulo mt-1 text-tinta-muda">{nome}</p>
            </li>
          ))}
        </ul>
      </Secao>

      <Secao
        id="botoes"
        rotulo="Botões"
        descricao="Um único componente, com três variantes. Altura de 48 px, o alvo de toque mínimo."
      >
        <div className="flex flex-col gap-4">
          <div>
            <Nota>Primário · uma ação principal por região</Nota>
            <div className="flex flex-wrap gap-2">
              <Botao>Enviar orçamento pelo WhatsApp</Botao>
              <Botao disabled>Indisponível</Botao>
            </div>
          </div>
          <div>
            <Nota>Secundário</Nota>
            <div className="flex flex-wrap gap-2">
              <Botao variante="secundario">Analisar outro arquivo</Botao>
              <Botao variante="secundario" disabled>
                Indisponível
              </Botao>
            </div>
          </div>
          <div>
            <Nota>Texto</Nota>
            <div className="flex flex-wrap gap-3">
              <Botao variante="texto">Imprimir ou salvar em PDF</Botao>
              <Botao variante="texto" disabled>
                Indisponível
              </Botao>
            </div>
          </div>
          <div>
            <Nota>No celular, o rótulo longo continua legível e o alvo continua com 48 px</Nota>
            <Botao className="w-full md:w-auto">Registrar o diagnóstico completo do veículo</Botao>
          </div>
        </div>
      </Secao>

      <Secao
        id="selos"
        rotulo="Selos"
        descricao="Estado em uma palavra. A cor nunca é a única pista. Detectado e realizado nunca se misturam (RN-02)."
      >
        <div className="flex flex-wrap gap-2">
          <Selo>Recusado</Selo>
          <Selo tom="detectado">Estimativa</Selo>
          <Selo tom="bom">Realizado</Selo>
          <Selo tom="ruim">Perdido</Selo>
        </div>
      </Secao>

      <Secao id="campos" rotulo="Campos" descricao="Rótulo, controle, dica e erro ligados para leitores de tela.">
        <div className="grid gap-4 md:grid-cols-2">
          <Campo rotulo="Placa" dica="Sete caracteres, com ou sem hífen." obrigatorio>
            {(p) => <Entrada {...p} placeholder="ABC1D23" />}
          </Campo>
          <Campo rotulo="Placa" erro="Placa inválida. Use sete caracteres.">
            {(p) => <Entrada {...p} defaultValue="ABC12" />}
          </Campo>
          <Campo rotulo="Cliente">{(p) => <Entrada {...p} disabled defaultValue="Campo desabilitado" />}</Campo>
          <Campo rotulo="Serviço">
            {(p) => (
              <Selecao {...p} defaultValue="">
                <option value="" disabled>
                  Escolha o serviço
                </option>
                <option>Troca de óleo e filtros</option>
                <option>Pastilhas e discos de freio</option>
                <option>Suspensão dianteira completa</option>
              </Selecao>
            )}
          </Campo>
          <Campo rotulo="Observações do diagnóstico" className="md:col-span-2">
            {(p) => <AreaDeTexto {...p} placeholder="O que o mecânico encontrou" />}
          </Campo>
          <div className="flex flex-wrap gap-x-4 md:col-span-2">
            <CaixaDeMarcar rotulo="Cliente autorizou contato por WhatsApp" defaultChecked />
            <CaixaDeMarcar rotulo="Enviar cópia ao cliente" />
            <CaixaDeMarcar rotulo="Desabilitada" disabled />
          </div>
        </div>
      </Secao>

      <Secao
        id="cartao"
        rotulo="Cartão"
        descricao="Agrupa um bloco só. Nunca uma fileira de cartões iguais. A marca em L é a assinatura: no máximo uma por tela."
      >
        <div className="grid gap-4 lg:grid-cols-12">
          <Cartao destaque className="lg:col-span-7">
            <TituloDoCartao>Novo orçamento</TituloDoCartao>
            <CorpoDoCartao className="flex flex-col gap-3">
              <Campo rotulo="Placa do veículo">{(p) => <Entrada {...p} placeholder="ABC1D23" />}</Campo>
              <Campo rotulo="Valor" dica="Em reais, como 1.280,50.">
                {(p) => <Entrada {...p} inputMode="decimal" placeholder="0,00" />}
              </Campo>
            </CorpoDoCartao>
            <AcoesDoCartao>
              <Botao>Salvar orçamento</Botao>
              <Botao variante="texto">Cancelar</Botao>
            </AcoesDoCartao>
          </Cartao>
          <Cartao className="lg:col-span-5">
            <TituloDoCartao>Sem destaque</TituloDoCartao>
            <CorpoDoCartao>
              <p className="text-tinta-muda">
                O cartão simples só separa um bloco do fundo, com um filete. Sem sombra, sem canto arredondado.
              </p>
            </CorpoDoCartao>
          </Cartao>
        </div>
      </Secao>

      <Secao id="avisos" rotulo="Avisos" descricao="Mensagem em linha. O erro é anunciado na hora; os demais, quando o leitor de tela puder.">
        <div className="flex max-w-[64ch] flex-col gap-3">
          <Aviso titulo="Informação">Os valores abaixo são detectados, não receita garantida.</Aviso>
          <Aviso tom="atencao" titulo="Atenção">
            2 orçamentos ainda estão dentro da validade e não entraram na conta.
          </Aviso>
          <Aviso tom="sucesso" titulo="Realizado">
            Orçamento aprovado pelo cliente e pago. Valor com evidência.
          </Aviso>
          <Aviso tom="erro" titulo="Não foi possível enviar">
            O telefone do cliente parece incompleto. Confira o número e tente de novo.
          </Aviso>
        </div>
      </Secao>

      <Secao id="dados" rotulo="Dados" descricao="Números grandes, tabelas de 48 px de linha e carregamento na forma do conteúdo.">
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 md:grid-cols-12">
            <Metrica rotulo="Detectado" tom="acento" caracteres={12} className="md:col-span-7">
              <Dinheiro centavos={2515550} />
            </Metrica>
            <Metrica rotulo="Realizado" tom="acento" contexto="com evidência" caracteres={11} className="md:col-span-5">
              <Dinheiro centavos={1160000} />
            </Metrica>
          </div>

          <Tabela>
            <caption className="sr-only">Exemplo de tabela</caption>
            <CabecalhoDaTabela>
              <LinhaDaTabela>
                <TituloDeColuna>Veículo</TituloDeColuna>
                <TituloDeColuna>Motivo</TituloDeColuna>
                <TituloDeColuna numerica>Valor</TituloDeColuna>
              </LinhaDaTabela>
            </CabecalhoDaTabela>
            <CorpoDaTabela>
              <LinhaDaTabela>
                <CelulaDaTabela className="rotulo text-tinta">LZX3C45</CelulaDaTabela>
                <CelulaDaTabela>
                  <Selo>Recusado</Selo>
                </CelulaDaTabela>
                <CelulaDaTabela numerica>
                  <Dinheiro centavos={675000} />
                </CelulaDaTabela>
              </LinhaDaTabela>
              <LinhaDaTabela>
                <CelulaDaTabela className="rotulo text-tinta">ZAQ3W45</CelulaDaTabela>
                <CelulaDaTabela>
                  <Selo tom="detectado">Revisão vencida · estimativa</Selo>
                </CelulaDaTabela>
                <CelulaDaTabela numerica>
                  <Dinheiro centavos={76500} />
                </CelulaDaTabela>
              </LinhaDaTabela>
            </CorpoDaTabela>
          </Tabela>

          <div>
            <Nota>Carregando · esqueleto na forma do conteúdo</Nota>
            <div className="flex flex-col gap-1">
              <Esqueleto className="h-3 w-2/5" />
              <Esqueleto className="h-6" />
              <Esqueleto className="h-6" />
            </div>
          </div>
        </div>
      </Secao>

      <Secao id="estados" rotulo="Estados" descricao="Toda tela com dado tem estas respostas, não só o caminho feliz.">
        <div className="flex flex-col gap-6">
          <EstadoVazio
            titulo="Nenhum orçamento ainda"
            descricao="Quando o primeiro veículo for registrado, os orçamentos aparecem aqui, do mais antigo ao mais recente."
            acao={<Botao>Registrar o primeiro veículo</Botao>}
          />
          <EstadoErro
            titulo="Não foi possível carregar"
            descricao={
              tentativas === 0
                ? "A conexão caiu antes de terminar. Seus dados não foram alterados."
                : `Tentativa ${tentativas + 1}. Seus dados continuam intactos.`
            }
            aoTentarDeNovo={() => setTentativas((t) => t + 1)}
          />
          <div>
            <Nota>Texto muito longo · corta em uma linha e guarda o texto completo</Nota>
            <p className="max-w-[40ch] truncate" title="Transportadora e Distribuidora Irmãos Albuquerque de Souza & Filhos Ltda">
              Transportadora e Distribuidora Irmãos Albuquerque de Souza &amp; Filhos Ltda
            </p>
          </div>
        </div>
      </Secao>
    </main>
  );
}
