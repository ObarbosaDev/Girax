# DESIGN.md · regras visuais da Girax

> **Status: direção v3.1, chapada. Aprovada em 27/11/2026 e corrigida em 30/11/2026.** Substitui a v1 (grafite com mono em caixa alta), rejeitada como genérica e sem vida. A v3 original foi rejeitada em seguida por excesso de degradê: a v3.1 tirou todos. Este arquivo é a lei do visual: toda tela o obedece, e qualquer mudança passa por aqui antes de passar pelo código.
>
> Referência viva: as telas do app e a página `/design`. O histórico da proposta está em [`docs/design/proposta/README.md`](docs/design/proposta/README.md).

## 1. Direção

**Painel de instrumentos de luxo.** A Girax é infraestrutura de receita para o setor automotivo, e quer ser tratada como uma empresa grande. O nome significa *giro*, e o produto mostra dinheiro.

- **Sem gradiente, sem vidro, sem brilho, sem sombra decorativa, sem desfoque.** Só cor sólida e borda de 1 px. Gradiente é o recurso mais batido das interfaces genéricas, e o fundador o rejeitou de forma explícita. Isto vale para fundos, botões, textos, bordas, ícones e gráficos.
- **O momento memorável é o hodômetro:** o dinheiro aparece em rodas de dígitos que giram ao carregar, ao lado de um mostrador. É a única animação de show.
- O resto é quieto e disciplinado: profundidade por camadas e vidro, não por decoração.
- Evitar os sinais de template: rótulos em caixa alta, mono nos rótulos, textos com ponto do meio, fundo quase preto com um acento só, fileira de cartões iguais.

## 2. Cor

**Regra do fundador: preto, grafite, prata, dourado e branco. Nada colorido.**

| Token | Escuro (padrão) | Claro | Uso |
|---|---|---|---|
| `--fundo` | `#0B0C0F` | `#ECEEF0` | Fundo da página, sempre cor sólida |
| `--superficie` | `#131519` | `#FFFFFF` | Painéis |
| `--superficie-2` | `#1A1D22` | `#F4F5F7` | Controles e camadas |
| `--superficie-3` | `#23272E` | `#E8EBEE` | Realce, item ativo |
| `--tinta` | `#F5F6F7` | `#0B0D10` | Texto principal |
| `--tinta-muda` | `#C3CAD2` | `#4A5260` | Texto secundário |
| `--tinta-fraca` | `#8B94A0` | `#5C6670` | Legendas e dicas |
| `--linha` | `#262A31` | `#D9DDE1` | Borda de 1 px entre blocos |
| `--acento` | `#D4AF37` | `#B8932F` | Dourado sólido: botão, marcas, dígitos |
| `--linha-controle` | `#6B7683` | `#8A929C` | Borda de campo (mínimo 3:1) |
| `--acento-texto` | `#E3C46A` | `#7A5A0B` | Texto e ícone em dourado |
| `--sobre-acento` | `#0A0B0D` | `#0A0B0D` | Texto sobre o botão dourado |

O dourado é sempre **uma cor sólida** (`#D4AF37`), com `#E2C04F` no hover. Texto sobre o botão dourado: preto, 9,7:1.

**O menu lateral e o painel de instrumentos são sempre escuros**, em qualquer tema.

**Estado nunca depende de cor.** Como a paleta é monocromática, o estado vem em ícone e texto: recusado (x), detectado (lupa), estimativa (relógio), realizado (check, selo dourado cheio). Erro usa ícone de alerta e peso de texto, não vermelho.

**Exceção declarada:** as placas dos veículos usam as cores reais (a faixa azul da Mercosul). Placa é conteúdo, não interface.

### Contraste medido (WCAG)
Escuro: texto 16,6:1, prata 10,9:1, `#8B94A0` 5,9:1, dourado 10,6:1, preto sobre o botão dourado 9,7:1. Claro: texto 19,5:1, `#4A5260` 7,9:1, dourado-escuro 6,4:1. Bordas de campo acima de 3:1 nos dois temas.

## 3. Tipografia

| Papel | Família | Uso |
|---|---|---|
| **Display** | Big Shoulders, 800 | Números e títulos de impacto: hodômetro, mostrador, títulos de tela |
| **Interface** | Instrument Sans (variável) | Tudo o mais, em minúsculas e com peso 500 a 650 |

- **Mono sai.** Serifa sai.
- **Rótulos em minúsculas**, sem caixa alta e sem espaçamento largo.
- Escala: Rótulo 13/20, Corpo 15/24, Título de painel 18/24, Título de tela 22/28, Métrica 48/48 (ajusta para caber), Display até 128/128.
- Todo número monetário usa algarismos tabulares e passa por `formatar()` (ADR 0003).
- **Nunca usar:** Inter, Roboto, Open Sans, Arial, Helvetica, system-ui, Geist.

## 4. Forma, espaço e profundidade

- Ritmo de 8 px. Alvo de toque mínimo de 48 px.
- **A forma própria da Girax é o canto chanfrado**, como o recorte de uma chapa estampada. **Raio zero em tudo** (as placas têm o raio da peça real). Painéis cortam o canto superior direito, teclas e etiquetas cortam o inferior direito.
- **Sem borda em painel, tecla e etiqueta**: a borda não acompanha o corte. Eles se separam do fundo só por tom de cor.
- **O campo é uma leitura de instrumento**: faixa preenchida com a linha embaixo, sem caixa em volta. A linha vira dourada no foco.
- **Títulos em Big Shoulders**, a voz condensada da marca: títulos de tela, de painel e de seção. O texto corrido e os rótulos ficam em Instrument Sans.
- **Profundidade por camadas de cor sólida**, não por efeito: fundo, painel, controle e realce são quatro tons distintos, separados por borda de 1 px.
- **Sem sombra, sem vidro e sem desfoque.** Nem mesmo em menu e barra fixa.
- O fundo da página é uma cor só.

## 5. Componentes

Referência viva em `/design`. Antes de criar qualquer componente, confira a lista.

| Componente | Caminho | Notas |
|---|---|---|
| `Botao`, `BotaoLink` | `@/components/ui/button` | A **tecla**: retângulo com o canto cortado e rótulo em tipo condensado, **sem ícone e sem contorno**. Dourado sólido (ação), grafite (secundário) ou só texto. 48 px, sentença que diz o resultado, sem seta no fim |
| `BotaoDeEnvio` | `@/components/ui/botao-de-envio` | Troca o rótulo enquanto envia |
| `Cartao` | `@/components/ui/card` | Painel cortado, sem borda. Agrupa **um** bloco. Nunca fileira de painéis iguais |
| `Selo` | `@/components/ui/badge` | Etiqueta retangular com o canto cortado, ícone e texto |
| `Aviso` | `@/components/ui/alert` | Painel com ícone, título e texto |
| `Entrada`, `AreaDeTexto`, `Campo`, `Selecao`, `CaixaDeMarcar` | `@/components/ui/*` | Borda de 3:1, foco com anel dourado |
| `Tabela`, `Esqueleto` | `@/components/ui/*` | |
| **`Icone`** | `@/components/ui/icone` | Conjunto próprio, ver seção 6 |
| **`Placa`** | `@/components/girax/placa` | Mercosul e prata, ver seção 7 |
| **`Hodometro`**, **`Mostrador`** | `@/components/girax/hodometro` | O momento memorável |
| `Dinheiro`, `Metrica`, `Marca`, `Pagina`, `EstadoVazio`, `EstadoErro` | `@/components/girax/*` | |

## 6. Ícones

Conjunto próprio, no mesmo traço de 1,7 px e grade de 24 px, em três famílias:

- **Carro:** frente, lado, chave, combustível.
- **Dinheiro:** cédula, moedas, cifrão, alta, recibo, cofre.
- **Peças:** disco de freio, pneu, vela, pistão, amortecedor, bateria, filtro de óleo, óleo, engrenagem, correia, chave inglesa, escapamento.

**Usar e abusar:** todo item de menu, todo dado de resumo, todo estado e toda linha de oportunidade leva ícone. A linha de oportunidade leva o ícone da **peça do serviço** (`iconeDoServico`).

## 7. Placas

Desenhadas por tipo, e o desenho troca enquanto se digita (`classificarPlaca`, `src/modules/veiculos/placa.ts`):

- **Mercosul** (`ABC1D23`): faixa azul com bandeira, BRASIL e emblema, letras pretas, selo holográfico.
- **Prata, a antiga** (`ABC-1234`): metal escovado, caracteres em relevo, moldura, furos de fixação e cidade e UF no topo.
- O quinto caractere decide: número é a prata, letra é a Mercosul. Antes disso a placa fica em branco.

Na interface a placa antiga se chama **prata**, como o fundador pediu.

## 8. Layout

- **Proibido:** fileira de painéis iguais, hero todo centralizado, sombra, caixa em volta de tudo, ícone dentro de quadradinho como decoração, botão arredondado com ícone, pílula, canto arredondado.
- **Preferido:** um painel de instrumentos escuro como protagonista, listas com divisores finos e a ação principal em dourado, colunas assimétricas.
- **Mobile primeiro** para o fluxo do mecânico: uma coluna, barra de navegação fixa embaixo, alvos de 48 px.
- Navegação: menu lateral escuro de 276 px no computador (item ativo com barra dourada), barra inferior no celular. Todos os itens com ícone.

## 8.1 Anatomia das telas (onde fica cada coisa)

Regra de ouro: **cada função tem um lugar fixo e o mesmo em todas as telas**. O usuário aprende uma vez.

**Casca (computador)**
- **Navegação no topo, sem menu lateral.** Uma barra escura e fixa: à esquerda a marca e, logo ao lado, os links (ícone e texto, o ativo com a barra dourada embaixo); à direita a busca global (Ctrl K), a unidade, a ação "Registrar veículo" e o menu da conta (iniciais). Tema e sair moram no menu da conta.
- A barra tem **uma ação global, em tecla secundária**. A chamada principal fica no corpo da tela, em dourado: assim a tela nunca tem duas teclas douradas.
- No celular: barra de cima com a marca e a conta, barra de baixo com os links.

**Abertura de tela de entrada (Painel)**
- Coluna centralizada: etiqueta (com "Hoje" em dourado e o contexto), título grande com **uma palavra em dourado**, subtítulo de uma frase, e a chamada principal com uma ação secundária ao lado. Logo abaixo, o bloco escuro de instrumentos como imagem de destaque.

**Cabeçalho da página** (sempre nesta ordem, de cima para baixo)
1. Caminho (migalhas).
2. Linha do título: **título à esquerda; à direita no máximo UMA ação primária e UMA secundária**. Ações a mais vão para o menu "Mais". Nunca duas teclas douradas na mesma tela.
3. Linha de contexto: período, unidade ou estado, em texto pequeno ao lado do título ou logo abaixo.

**Telas de lista** (Veículos, Oportunidades, Clientes)
- Barra de ferramentas logo abaixo do cabeçalho: **busca à esquerda, filtros ao lado, ordem e visualização à direita**.
- Abas só quando as partes são conjuntos diferentes de dados, com a contagem em cada uma.
- Ao selecionar linhas, a barra de ferramentas é **substituída** pela barra de ações em lote ("3 selecionadas: Chamar, Exportar, Limpar").
- Colunas: identificador à esquerda, status no meio, **números alinhados à direita**, ação da linha no fim. Cabeçalho fixo ao rolar.
- Lista e detalhe lado a lado no computador (mestre e detalhe). No celular, o detalhe abre em tela cheia com voltar.

**Painel de detalhe**
- No topo: identificação e a **ação primária da linha**, à direita. No fim, separadas por um filete: ações destrutivas, em texto, nunca em dourado.

**Formulários**
- Uma coluna, rótulo acima do campo, dica abaixo. Agrupados por assunto com título de grupo.
- **Rodapé de ações alinhado à esquerda, junto aos campos**: primária primeiro, "Cancelar" em texto depois. Em formulário longo, o rodapé fica fixo na base da janela.
- A confirmação de ação destrutiva é uma janela com o nome do que será apagado e o botão que repete a ação ("Apagar veículo ABC1D23"), nunca "OK".

**Painel (dashboard)**
- De cima para baixo: seletor de período à direita do título; faixa de indicadores; o gráfico principal; prateleiras de ação ("Para chamar hoje"); listas de apoio. Do que exige decisão para o que informa.
- Cada seção: título à esquerda, "Ver todas" à direita. O clique no indicador leva à lista que o explica.

**Nunca**
- Botão primário no canto errado de cada tela, ação importante escondida só em menu, a mesma função em dois lugares da mesma tela, rolagem horizontal para achar botão.

## 9. Conteúdo

Português do Brasil, frases com verbo e rótulos em minúsculas. Nada de lorem ipsum. Fala-se em reais e em resultado, nunca em "inteligência artificial" como argumento. Detectado e realizado nunca se misturam (RN-02). Botões dizem o resultado ("Chamar no WhatsApp"). O erro não pede desculpas: diz o que houve e o que fazer.

## 10. Estados obrigatórios

Carregando (esqueleto na forma do conteúdo), vazio (com ícone e a próxima ação), erro (o que houve e como resolver), texto longo (corte com reticências e texto completo no `title`), sem permissão, dados insuficientes e celular de 375 px.

## 11. Movimento

- **Um momento orquestrado:** o hodômetro gira e o ponteiro do mostrador varre, juntos, ao carregar. Dura cerca de 2 s.
- Movimento que responde a uma ação é bem-vindo: a placa vira ao mudar de tipo, o botão sobe no hover, o campo ganha o anel dourado.
- **Sem** entrada em fade-and-slide em cada seção e **sem** hover em todo cartão.
- `prefers-reduced-motion` desliga tudo.

## 12. Acessibilidade

Contraste conforme a seção 2. Foco visível com anel dourado de 3 px. Tudo operável por teclado. Cor nunca é a única pista. `lang="pt-BR"`. O hodômetro e as placas têm `role="img"` e `aria-label` com o valor.

## 13. Processo da fase visual

1. DESIGN.md aprovado antes de qualquer tela.
2. Inventário de componentes conferido antes de cada tela.
3. Toda tela cobre todos os estados da seção 10.
4. Verificação com captura de tela: compara-se, lista-se o diff por espaçamento, hierarquia, tamanho e alinhamento, corrige-se só o que difere e mostra-se antes e depois.
5. Cada peça é um commit curto.

## 14. Decisões em vigor

1. Tema **escuro por padrão**, com troca para o claro. O menu e o painel de instrumentos ficam escuros nos dois.
2. Placas com as **cores reais**.
3. A placa antiga se chama **prata** na interface.
4. Componentes no padrão shadcn (`cva` + `cn`), escritos sobre os nossos tokens, sem o CLI do shadcn.
5. O número em Display encolhe para caber, mas nunca passa do tamanho do nível.
