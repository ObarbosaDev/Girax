# Girax

**Infraestrutura de receita para o aftermarket automotivo.**

A Girax é uma camada de inteligência que fica sobre a operação de uma oficina, de um centro automotivo ou de uma concessionária e responde a uma pergunta que o dono raramente consegue responder com precisão: **quanto dinheiro está parado entre o diagnóstico e o pagamento, e o que fazer hoje para recebê-lo.**

Orçamento que o cliente não aprovou, revisão que venceu e ninguém avisou, retorno que nunca aconteceu, margem que escorreu num serviço mal precificado. A Girax encontra esse dinheiro, mostra em reais e entrega a próxima ação, com o cliente certo, a mensagem pronta e a peça marcada no veículo.

> Autor e fundador: **Matheus Barbosa**.

---

## Sumário

1. [A tese](#a-tese)
2. [O que já funciona](#o-que-já-funciona)
3. [As telas](#as-telas)
4. [O veículo em 3D](#o-veículo-em-3d)
5. [Princípios do produto](#princípios-do-produto)
6. [Arquitetura](#arquitetura)
7. [Segurança e isolamento](#segurança-e-isolamento)
8. [Linguagem visual](#linguagem-visual)
9. [Qualidade e testes](#qualidade-e-testes)
10. [Como rodar](#como-rodar)
11. [Estrutura do repositório](#estrutura-do-repositório)
12. [Documentação](#documentação)
13. [Roadmap](#roadmap)
14. [Como trabalhamos](#como-trabalhamos)
15. [Licença e autoria](#licença-e-autoria)

---

## A tese

Uma oficina fatura sobre o que o cliente aprova. O que ele **não** aprova, ou o que ele aprovaria se fosse lembrado, não aparece em nenhum relatório de um sistema de gestão comum, porque o sistema registra o que aconteceu, não o que deixou de acontecer.

A Girax inverte o ponto de vista:

- **Recuperação de receita.** Orçamentos recusados ou vencidos sem resposta viram uma fila de oportunidades ordenada por valor.
- **Retorno de cliente.** Revisões vencidas viram lembretes, com a janela de manutenção de cada veículo.
- **Margem.** Serviços vendidos abaixo do que deveriam aparecem como desvio, não como surpresa no fim do mês.

Tudo isso em reais, nunca em "score" ou em "inteligência" abstrata. O dono entende o número porque é o dinheiro dele.

A Girax **não é um ERP**. Não emite nota fiscal, não controla estoque, não substitui o financeiro. O filtro de decisão do produto está em [Escopo](docs/ESCOPO.md): se algo não ajuda a identificar, recuperar ou ampliar o dinheiro que passa pela operação, está fora.

---

## O que já funciona

A fundação está de pé e funcionando de ponta a ponta, com banco real:

| Área | O que existe |
|---|---|
| **Conta e acesso** | Cadastro, login, sessão de 7 dias, abertura da oficina (cria organização e unidade, e a pessoa vira dona) e papéis por unidade: dono, gerente, consultor e mecânico |
| **Multiunidade** | Uma organização pode ter várias unidades, com troca de unidade na barra superior. Os dados de uma unidade são invisíveis às outras, garantido no banco |
| **Veículos** | Registro com placa, marca, modelo, ano, quilometragem, **tipo do veículo** e cliente opcional. Lista com busca por placa ou nome do cliente. Página de cada veículo |
| **Placa** | Reconhecimento do padrão pela digitação (Mercosul ou o padrão antigo) e desenho da placa correta, ao vivo |
| **Diagnóstico de receita perdida** | Lê um CSV exportado de qualquer sistema, **no navegador**, e mostra o dinheiro detectado, sem enviar o arquivo a servidor nenhum |
| **Oportunidades** | Fila com filtro, busca e ordenação, cartão de orçamento, mensagem pronta e atalho para o WhatsApp |
| **Painel** | Abertura, gráfico do mês, indicadores, pátio, ranking de serviços e movimento do dia |
| **Veículo em 3D** | Desenho técnico girável com a peça do serviço marcada, para dez tipos de veículo |
| **Tema** | Claro (padrão) e escuro |

**Ainda não existe** (e a documentação não finge que existe): orçamento gravado no banco, aprovação pelo cliente, ordem de serviço, financeiro, convite de membros pela tela, verificação de e-mail e recuperação de senha. As telas de painel e de oportunidades rodam hoje sobre **dados de exemplo**, e dizem isso na própria tela, até o orçamento real existir. O [Roadmap](#roadmap) mostra a ordem.

---

## As telas

| Rota | O que é |
|---|---|
| `/` | Página de apresentação: o problema, como funciona, o funil honesto e as placas |
| `/cadastrar`, `/entrar`, `/comecar` | Criar conta, entrar e abrir a oficina |
| `/app` | Painel da unidade. Abertura, gráfico do mês, indicadores, pátio, ranking e movimento |
| `/app/oportunidades` | A fila de dinheiro parado, com abas, filtro, cartão do orçamento e o veículo em 3D |
| `/app/veiculos` | Fichas dos veículos, com busca |
| `/app/veiculos/novo` | Registro de veículo, pensado para o celular |
| `/app/veiculos/[id]` | Ficha e desenho 3D do veículo, com seletor de serviço |
| `/diagnostico` | Relatório de receita perdida a partir de um CSV, lido no navegador |
| `/design` e `/design/cartoes` | Referência viva dos componentes e das direções de cartão |

A navegação do app fica numa barra horizontal no topo, com a marca e os links à esquerda e a busca global (**Ctrl K**), a unidade, a ação principal e o menu da conta à direita. No celular, a barra de baixo leva os mesmos links ao alcance do polegar.

---

## O veículo em 3D

Em vez de listar "freios e suspensão" num orçamento, a Girax **mostra onde está o problema**.

O veículo é desenhado em projeção técnica (linhas prata sobre grafite, grade no chão), gira com o dedo ou o mouse, e cada peça do serviço ganha um marcador dourado numerado, com o nome da peça na lista logo abaixo, para quem não enxerga a cena.

- **Dez tipos:** hatch, sedan, cupê, pickup pequena de duas portas, camionete, moto carenada, moto naked, moto big trail, caminhão e ônibus. Cada um tem silhueta própria, com rodas, vidros e frestas de porta.
- **Peças marcáveis:** motor, freios dianteiros e traseiros, suspensão dianteira e traseira, rodas e pneus, câmbio e embreagem, escapamento, bateria, ar-condicionado e direção. A moto não tem ar-condicionado, e o desenho respeita isso.
- **Do serviço à peça:** o texto do serviço aponta as peças. "Freios traseiros" marca só a traseira, "Freios" marca as duas, "Alinhamento" marca as rodas. Serviço sem correspondência mostra o veículo sem marcador, nunca um chute.
- **Tudo por código.** O desenho é gerado a partir de dados (contornos, eixos, posições), sem modelo baixado e sem direitos de terceiros.
- **Acessível.** Respeita "reduzir movimento", tem alternativa em texto e cai numa lista de peças onde o navegador não desenha em 3D.

O desenho é genérico por tipo e avisa isso: não é o modelo exato do veículo. O tipo é um campo do cadastro, então cada veículo abre no desenho certo.

---

## Princípios do produto

1. **Honestidade do funil.** Valor *detectado* nunca é receita. Só o *realizado*, com evidência, conta. As duas coisas nunca se misturam na tela (regra RN-02).
2. **Dinheiro em centavos inteiros.** Nenhum valor monetário passa por ponto flutuante. Contas grandes usam `BigInt`, e a formatação acontece só na borda ([ADR 0003](docs/adr/0003-dinheiro.md)).
3. **O erro é sempre para baixo.** Estimativa nunca é apresentada como orçamento, e o retorno vencido leva "≈" e a mediana do que o cliente já aprovou.
4. **Privacidade por construção.** O diagnóstico roda no navegador do dono: o arquivo dele não sai do computador (RN-83).
5. **Escopo protegido.** A Girax não é um ERP. Cada pedido novo passa pelo [filtro de escopo](docs/ESCOPO.md).
6. **Mecânico primeiro.** O fluxo de campo é pensado para o celular: uma coluna, alvos de 48 px e formulários curtos.

---

## Arquitetura

```
 navegador                 Next.js (App Router)                 PostgreSQL 17
┌──────────────┐        ┌──────────────────────────┐        ┌──────────────────┐
│ React 19     │  ───▶  │ Páginas e ações (server) │  ───▶  │ RLS por unidade  │
│ Diagnóstico  │        │ Módulos de domínio       │        │ Papel limitado   │
│ (CSV local)  │        │ Better Auth              │        │ Drizzle + SQL    │
│ Cena 3D      │        │ Drizzle ORM              │        │ Migrações        │
└──────────────┘        └──────────────────────────┘        └──────────────────┘
```

### Tecnologia

| Camada | Escolha | Por quê |
|---|---|---|
| Linguagem | TypeScript estrito (alvo ES2022) | Um tipo para o dado do banco até a tela |
| Aplicação | Next.js 16 (App Router, Cache Components) e React 19 | Servidor e cliente na mesma base, com páginas pré-renderizadas onde possível |
| Estilo | Tailwind CSS 4 (configuração em CSS) | Tokens de cor e espaço num lugar só |
| Banco | PostgreSQL 17 | Transações e **segurança por linha** nativas |
| Acesso a dados | Drizzle ORM e drizzle-kit | SQL explícito, migrações versionadas |
| Autenticação | Better Auth, com identificadores UUID | Sessão no servidor, senha de no mínimo 10 caracteres |
| Validação | Zod | A mesma regra para o formulário e para o servidor |
| 3D | three.js e react-three-fiber | Desenho gerado por código, sem ativos externos |
| Leitura de CSV | Papa Parse | Roda no navegador, com decodificação UTF-8 e Windows-1252 |
| Testes | Vitest | Unitários e de integração contra um banco real |

A escolha completa, com as alternativas descartadas, está em [ADR 0001](docs/adr/0001-stack.md).

### Módulos de domínio

O código de negócio vive em `src/modules`, separado das telas, e é **puro** onde possível: recebe dados, devolve dados, não lê relógio nem banco. Isso é o que torna as regras testáveis.

| Módulo | Responsabilidade |
|---|---|
| `acesso` | Papéis, permissões, convites e formulários de conta |
| `veiculos` | Placa, validação, registro, busca, carrocerias, zonas do veículo e serviços comuns |
| `diagnostico` | Leitura do CSV, normalização, regras de detecção, oportunidades, filtro, ordem e mensagem do WhatsApp |
| `painel` | Dados de desempenho e as contas dos gráficos |

### Decisões que merecem destaque

- **Diagnóstico sem servidor.** O CSV é lido, normalizado e analisado no navegador. Duplicatas são tiradas, datas e valores são tolerantes a formatos brasileiros, e cada linha recusada volta com o motivo. Nada é alterado em silêncio (RN-80).
- **Detecção honesta.** Um orçamento pendente só vira "perdido" depois da validade (15 dias). O retorno vencido é uma **estimativa**, marcada como tal, calculada pela mediana dos serviços aprovados do próprio veículo.
- **Sessão com Cache Components.** A sessão só existe em tempo de requisição, então a casca do app é lida atrás de uma fronteira de `Suspense` ([ADR 0005](docs/adr/0005-sessao-e-cache-components.md)).

---

## Segurança e isolamento

A Girax atende várias oficinas no mesmo banco. Por isso o isolamento não é um `WHERE` que alguém pode esquecer: é uma garantia do próprio PostgreSQL.

- **Segurança por linha (RLS).** Toda tabela de negócio exige o contexto da unidade. A aplicação define `app.unidade_id` dentro de cada transação, e o banco só devolve as linhas daquela unidade.
- **Papel limitado.** O aplicativo conecta como `girax_app`, sem superusuário e sem poder de contornar a RLS. O dono do banco só é usado nas migrações.
- **Chaves estrangeiras compostas.** Um veículo só pode apontar para um cliente **da mesma unidade**; o banco recusa o resto.
- **Funções seguras para o que é de fora da unidade.** Cadastro de oficina e convites passam por funções `SECURITY DEFINER` estreitas. Convites guardam só o *hash* SHA-256 do código.
- **Restrições no banco.** Formato da placa, quilometragem não negativa e tipo do veículo válido são verificados pelo banco, além da validação da tela.
- **Segredos fora do código.** Variáveis de ambiente em `.env.local`, ignorado pelo git. O arquivo de exemplo não traz segredo válido.
- **Ações refazem a autorização.** Uma ação de servidor pode ser chamada de fora da tela, então cada uma confere login, vínculo e permissão por conta própria.

O isolamento é provado por teste de integração: duas oficinas de teste que **não enxergam os dados uma da outra** é o critério de avanço da Fase 0. Detalhes em [ADR 0002](docs/adr/0002-multi-unidade.md) e [Infraestrutura](docs/INFRA.md).

---

## Linguagem visual

A Girax tem aparência própria. A direção, as regras e os estados estão em [DESIGN.md](DESIGN.md), que é a lei da camada visual.

- **Paleta fechada:** preto, grafite, prata, dourado e branco. Nada colorido. Estado vem de ícone e texto, nunca só de cor.
- **Zero degradê, vidro, desfoque e sombra decorativa.** Só cor sólida.
- **Forma própria:** o canto chanfrado, como o recorte de uma chapa estampada. Raio zero em tudo. Botão é uma tecla de painel, com o rótulo em tipo condensado.
- **Cartões com a forma do assunto:** o orçamento é uma ordem de serviço de papel, o pátio usa etiquetas de peça, os indicadores são mostradores de instrumento, o veículo é uma ficha com hodômetro.
- **Tipografia:** Big Shoulders para títulos e números, Instrument Sans para o texto.
- **Ícones próprios** de carro, dinheiro e peças, no mesmo traço.
- **Anatomia das telas:** onde fica cada botão e cada função é regra, e é a mesma em todas as telas.
- **Tema claro e escuro**, com o menu e os instrumentos sempre escuros.
- **Acessibilidade:** contraste medido, foco visível, alvos de 48 px, texto alternativo e respeito a "reduzir movimento".

---

## Qualidade e testes

A prioridade de teste é proporcional ao risco: **onde há dinheiro, há teste**.

| Camada | O que cobre | Comando |
|---|---|---|
| Unitários | Dinheiro, placa, validação, diagnóstico, oportunidades, desempenho do painel, carrocerias e zonas | `npm test` |
| Integração | Banco real com o papel limitado: isolamento por unidade, acesso, registro e busca de veículos | `npm run test:integracao` |
| Tipos e lint | TypeScript estrito e ESLint | `npm run typecheck` e `npm run lint` |
| Build | Compilação de produção e pré-renderização | `npm run build` |

Hoje são **389 testes unitários** e **81 de integração**. Os motores críticos (dinheiro e diagnóstico) passaram por teste de mutação manual: quebrar a regra de propósito e confirmar que o teste falha.

O banco de teste (`girax_teste`) é recriado do zero a cada rodada. A integração contínua está configurada para rodar tudo isso a cada envio, com um PostgreSQL de verdade ([workflow](.github/workflows/ci.yml)). Como o repositório ainda não tem remoto, ela **ainda não foi executada**; hoje a verificação é feita localmente antes de cada commit.

**Lacuna conhecida:** não há teste automatizado de ponta a ponta no navegador. A estratégia está em [Testes](docs/TESTES.md), com o que ainda falta montar.

---

## Como rodar

Requisitos: **Node.js 22 ou superior** e **Docker**.

```bash
npm install
cp .env.example .env.local      # variáveis de ambiente (o .env.local não vai para o git)
docker compose up -d            # banco PostgreSQL local, na porta 5433
npm run db:migrar               # cria as tabelas
npm run dev
```

Preencha `BETTER_AUTH_SECRET` no `.env.local` com um valor próprio e aleatório (o arquivo de exemplo traz o comando para gerar). Depois abra `http://localhost:3000`.

O banco local cria dois papéis: `girax` (dono, usado só nas migrações) e `girax_app` (usado pelo aplicativo, que obedece ao isolamento por unidade). Cria também o banco `girax_teste`. As credenciais do `docker-compose.yml` valem **só para a sua máquina**.

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Serve o build de produção |
| `npm run lint` | Análise de código |
| `npm run typecheck` | Gera os tipos de rota e checa os tipos |
| `npm test` | Testes unitários |
| `npm run test:integracao` | Testes de integração, contra o banco `girax_teste` |
| `npm run db:generate` | Gera uma migração a partir do schema |
| `npm run db:migrar` | Aplica as migrações no banco local |

---

## Estrutura do repositório

```
src/
  app/                    telas e rotas (Next.js App Router)
    (publico)/            cadastro, entrada e abertura da oficina
    app/                  área logada: painel, oportunidades, veículos
    diagnostico/          o diagnóstico de receita perdida
    design/               referência viva dos componentes
  components/
    ui/                   botão, campo, selo, tabela, aviso e ícones
    girax/                placa, cartões, hodômetro e projeção 3D
    graficos/             gráfico de linha, minigráfico e formatos
  modules/                regras de negócio, separadas das telas
    acesso/  veiculos/  diagnostico/  painel/
  db/
    schema/               tabelas (Drizzle)
    migrations/           migrações em SQL, versionadas
  lib/                    dinheiro, ambiente, sessão e autenticação
docs/                     negócio, regras, escopo, testes, infra e decisões
infra/banco/              preparação do papel limitado do banco
marketing/                vídeo-pitch e material de divulgação
```

---

## Documentação

| Documento | Para quê |
|---|---|
| [Modelo de negócio](docs/NEGOCIO.md) | Quem paga, como cobramos e a economia da unidade |
| [Regras de negócio](docs/REGRAS.md) | As regras do produto, com código (RN-xx) |
| [Escopo](docs/ESCOPO.md) | O que está dentro e fora do produto |
| [Diagnóstico](docs/DIAGNOSTICO.md) | A ferramenta de venda: relatório de receita perdida a partir de um CSV |
| [Design](DESIGN.md) | Regras visuais: tipografia, cor, espaço, componentes, anatomia das telas e estados |
| [Estudo de telas e nichos](docs/produto/estudo-de-telas-e-nichos.md) | Mapa de telas, painel, gráficos e perfis por tipo de oficina |
| [Metodologia](docs/METODOLOGIA.md) | Fases, definição de pronto e uso do git |
| [Estratégia de testes](docs/TESTES.md) | Como garantimos que as regras de dinheiro estão certas |
| [Infraestrutura](docs/INFRA.md) | Ambientes, banco, deploy, backup, segurança e monitoramento |
| [Decisões técnicas](docs/adr) | Por que cada escolha foi feita (ADR 0001 a 0005) |

---

## Roadmap

O roteiro completo, com o critério de avanço de cada fase, está em [Metodologia](docs/METODOLOGIA.md). Em resumo:

| Fase | Entrega | Situação |
|---|---|---|
| 0 | Fundação: identidade visual, layout, CI, banco, login por unidade, dinheiro e testes de isolamento | **Feita** (a CI está escrita, falta rodar num remoto) |
| 1 | Analisador de CSV e relatório de receita perdida | **Feita** (falta validar com dado real de uma oficina) |
| 2 | Veículo e orçamento no celular | Veículo **feito**, orçamento a fazer |
| 3 | Link de aprovação e envio por WhatsApp | A fazer (o atalho para o WhatsApp já existe) |
| 4 | Fila de oportunidades persistida, funil e log de eventos | Tela feita sobre dados de exemplo, persistência a fazer |
| 5 | Dashboard e tela de Resultado | Tela feita sobre dados de exemplo, dados reais a fazer |
| 6 | Beta com três oficinas | A fazer |

Depois do beta, na ordem que ele indicar: Motor de Margem, Motor de Retorno e o histórico permanente do veículo (Vehicle Passport).

Pendências técnicas conhecidas: teste ponta a ponta no navegador, verificação de e-mail, recuperação de senha, convite de membros pela tela e perfis por tipo de oficina (mecânica geral, troca de óleo, funilaria e outros), descritos no [estudo de telas e nichos](docs/produto/estudo-de-telas-e-nichos.md).

---

## Como trabalhamos

- **Um commit por coisa feita**, curto, em português, no formato `tipo: descrição`. Tipos: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`.
- **Antes de commitar:** `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`. Quando mexe em banco, também `npm run test:integracao`.
- **Regra de negócio nova ou alterada** exige atualizar [Regras de negócio](docs/REGRAS.md) e ter teste.
- **Visual:** mudança de visual começa pelo [DESIGN.md](DESIGN.md) e passa por captura de tela no desktop e no celular.
- **Banco:** toda mudança vira uma migração versionada. O schema espelha as restrições, e há teste para o que precisa ficar igual no código e no banco.
- **Nunca versionar segredos.** Variáveis ficam em `.env.local`.
- **Definição de pronto:** funciona no celular, tem teste nas regras de dinheiro, tem os estados de carregamento, vazio e erro, e está documentado.

---

## Licença e autoria

**Software proprietário. Todos os direitos reservados.**

Girax é uma criação autoral de **Matheus Barbosa**, que concebeu o produto, o modelo de negócio, a linguagem visual e a arquitetura. © 2026 Matheus Barbosa. Nenhuma parte deste repositório pode ser copiada, distribuída ou usada sem autorização expressa do autor.
