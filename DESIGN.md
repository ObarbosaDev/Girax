# DESIGN.md · regras visuais da Girax

> **Status: aprovado em 27/11/2026.** Este arquivo é a lei do visual: toda tela o obedece, e qualquer mudança passa por aqui antes de passar pelo código.
>
> Base já aplicada: fontes em `src/app/layout.tsx` e tokens em `src/app/globals.css`. A paleta padrão do Tailwind foi zerada, então só existem as cores da seção 4. A pilha de fontes padrão do Tailwind (`Roboto`, `Arial`...) foi substituída pelas nossas, e isso foi verificado no navegador.
>
> Origem: o capítulo 17 do documento da tese (identidade) e a auditoria do repositório feita em 27/11/2026. Todo número de contraste abaixo foi **calculado**, não estimado.

## 1. Auditoria do repositório

| Item | Situação encontrada | Consequência |
|---|---|---|
| Estilo | Tailwind 4.3 em modo CSS (`@import "tailwindcss"` e `@theme`). Sem `tailwind.config` | Os tokens vivem em `src/app/globals.css`, dentro de `@theme` |
| Fontes | Geist e Geist Mono (padrão do scaffold), com `Arial` no `body` | **Todas saem.** `Arial` está proibida, e Geist é a cara de template |
| Cores | `#ffffff` e `#171717`, com cinzas `zinc` soltos na página | Substituídas pelos tokens da seção 4 |
| Idioma do HTML | `lang="en"` | Corrigir para `pt-BR` |
| Componentes | **Nenhum.** Só `layout.tsx`, `page.tsx` (página de boas-vindas do Next) e `globals.css` | Não há o que reaproveitar. A seção 8 lista o que será instalado |
| Bibliotecas de UI | Nenhuma (sem Radix, shadcn, clsx, cva, lucide) | Entram quando a primeira tela precisar, com aval |
| `components.json` | Não existe | shadcn/ui ainda não foi inicializado |

A página atual é descartável e será substituída.

## 2. Direção estética

**Técnico.** O produto parece um instrumento de precisão, como o mostrador de um dinamômetro: números grandes e exatos, rótulos em mono, muito espaço e quase nenhuma caixa.

- A serifa do texto corrido é o registro de leitura longa. Não é uma segunda direção.
- Não é "limpo e moderno", nem estética de startup de IA, nem ERP antigo com tabelas cheias de borda.
- O objetivo é que o dono da oficina olhe e leia **dinheiro**, não "funcionalidades".

## 3. Tipografia

### 3.1 Famílias

| Papel | Família | Como carregar | Detalhe |
|---|---|---|---|
| **Display** | Big Shoulders | `next/font/google`, `Big_Shoulders` | Variável, eixo de peso 100–900 e eixo óptico 10–72. **Atenção:** a tese cita "Big Shoulders Display", nome que não existe mais no `next/font` |
| **Corpo** | Source Serif 4 | `Source_Serif_4` | Variável, peso 200–900, eixo óptico 8–60, com itálico |
| **Mono** | IBM Plex Mono | `IBM_Plex_Mono` | Pesos estáticos 100–700. Não existe 800 |

### 3.2 Nunca usar

`Inter`, `Roboto`, `Open Sans`, `Arial`, `Helvetica`, `system-ui`, `-apple-system`, **Geist** (padrão do scaffold), `Poppins`, `Montserrat`. Fonte de fallback só entre as da própria família, ou `serif` e `monospace` genéricos, nunca uma sans-serif de sistema.

### 3.3 Escala

Saltos de aproximadamente 3x, com pesos nos extremos. Altura de linha sempre múltipla de 8.

| Nível | Tamanho | Linha | Família e peso | Uso |
|---|---|---|---|---|
| **Rótulo** | 12 px | 16 | Mono 500, caixa alta, espaçamento de letras 0,12em | Rótulos, cabeçalhos de seção, tags, legendas |
| **Corpo** | 16 px | 24 | Serifa 400 (itálico para ênfase) | Todo texto corrido e células de tabela |
| **Métrica** | 48 px | 48 | Display **800** (ou **200** para números de apoio) | Valores em reais, totais, títulos de tela |
| **Display** | 144 px | 144 | Display **800** | Só abertura de página e a tela de resultado |

Regras:
- **Pesos de título e números: 200 ou 800.** Nunca 500, 600 ou 700.
- **Exceção declarada:** texto de leitura fica em 400. Serifa fina demais cansa em corpo de 16 px.
- **Display abaixo de 48 px não existe.** Se o texto é pequeno, ele é Corpo ou Rótulo.
- Hierarquia vem de **família + tamanho + peso**, não de caixas. Cabeçalho de seção é um Rótulo em mono, não um título grande.
- Todo número monetário usa `font-variant-numeric: tabular-nums`.
- Dinheiro é sempre formatado por `formatar()` de `@/lib/dinheiro`. Nunca com `toFixed`, nunca na mão.
- Linhas de texto corrido com no máximo 68 caracteres.

> **Ponto para decidir (seção 12, item 1):** uma escala só com 12 / 16 / 48 / 144 não tem degrau intermediário. Telas densas, como tabelas, resolvem isso com Rótulo e Corpo. Se aparecer um caso real que peça um 24, ele entra aqui antes de entrar no código.

## 4. Cor

**Uma cor dominante e um acento**, todas como variáveis CSS em `@theme`.

- **Dominante: grafite.** Toda a escala neutra (fundo, superfície, texto, bordas) é a mesma família fria de grafite.
- **Acento: âmbar-bronze.** Um só.
- **Proibido:** gradientes de qualquer tipo, roxo, índigo, azul elétrico e verde ácido. Nenhum "gradiente roxo sobre branco".
- **Cores de estado** (verde "recuperado", vermelho "perdido") existem **só para significado financeiro**, nunca para decorar. Aparecem sempre junto de texto ou ícone, nunca sozinhas.

### 4.1 Tokens

Os valores da tese foram **mantidos, exceto onde o contraste medido reprovou** (marcados com ✱).

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--fundo` | `#EEF0F1` | `#0C0E10` | Fundo da página |
| `--superficie` | `#FFFFFF` | `#15181B` | Áreas elevadas e campos |
| `--superficie-2` | `#E4E7E9` | `#1C2023` | Cabeçalho de tabela, linha em hover |
| `--tinta` | `#14171A` | `#EDEEEC` | Texto principal |
| `--tinta-muda` | `#565D63` | `#A2A9AE` | Texto secundário |
| `--tinta-fraca` ✱ | `#636A71` | `#767D83` | Legendas e dicas. Antes `#7C838A` (3,36:1) |
| `--linha` | `#CBD0D3` | `#2B3034` | Filete decorativo entre blocos |
| `--linha-controle` ✱ | `#7C838A` | `#767D83` | Borda de campo e botão (precisa de 3:1) |
| `--acento` | `#A8631A` | `#E2A24A` | Fundo de botão primário, anel de foco, marcas |
| `--acento-texto` ✱ | `#8A4F13` | `#E2A24A` | Texto e link em âmbar. Antes o texto usava `--acento` (4,11:1) |
| `--acento-suave` | `#F1E3D0` | `#2E2314` | Fundo de destaque suave |
| `--bom` ✱ | `#1A7049` | `#4FBE8B` | "Recuperado" e "realizado". Antes `#1F8055` (4,29:1) |
| `--ruim` | `#B23B2E` | `#E27364` | "Perdido" e erro |

### 4.2 Contraste medido (WCAG)

| Par | Claro | Escuro |
|---|---|---|
| `--tinta` sobre `--fundo` | 15,74:1 | 16,61:1 |
| `--tinta-muda` sobre `--fundo` | 5,85:1 | 8,12:1 |
| `--tinta-fraca` sobre `--fundo` | 4,80:1 | 4,63:1 |
| `--acento-texto` sobre `--fundo` | 5,73:1 | 8,75:1 |
| `--acento-texto` sobre `--superficie` | 6,55:1 | 8,06:1 |
| `--bom` sobre `--fundo` | 5,31:1 | 8,35:1 |
| `--ruim` sobre `--fundo` | 5,16:1 | 6,33:1 |
| Texto branco sobre botão `--acento` | 4,70:1 | n/a |
| `--fundo` sobre botão `--acento` | n/a | 8,75:1 |
| `--linha-controle` sobre `--fundo` | 3,36:1 | 4,63:1 |
| Anel de foco `--acento` sobre `--fundo` | 4,11:1 | 8,75:1 |

Tudo de texto está em 4,5:1 ou mais. Bordas de controle e foco estão em 3:1 ou mais. O `--linha` é decorativo e **não** pode ser a única pista de que algo é um campo.

### 4.3 Uso do acento
- Disciplina: o âmbar ocupa uma fração pequena da tela. No máximo **um destaque forte por região**: o botão primário, ou o valor principal, não os dois competindo.
- Botão primário claro: fundo `--acento` com texto branco. Botão primário escuro: fundo `--acento` com texto `--fundo`.
- Tema: segue o sistema (`prefers-color-scheme`) e aceita `data-theme="light|dark"` para troca manual.

## 5. Espaçamento e forma

### 5.1 Ritmo de 8 px
Escala: **8, 16, 24, 32, 48, 64, 96, 128**. O passo de 4 px só aparece dentro de componentes (espaço entre ícone e texto). Nenhum valor fora disso, nenhum `13px` ou `22px`.

| Elemento | Medida |
|---|---|
| Largura máxima de conteúdo | 1.184 px (148 × 8) |
| Margem lateral da página | 16 px no celular, 32 px no tablet, 64 px no desktop |
| Barra lateral | 240 px |
| Barra superior | 56 px |
| Linha de tabela | 48 px |
| Alvo de toque mínimo | 48 × 48 px |

### 5.2 Forma
- **Cantos vivos:** raio de **2 px** no máximo. Nada de cartão arredondado nem botão em pílula.
- **Hierarquia por tipo e espaço, não por caixa.** Uma região se separa de outra com espaço (32 a 64 px) e, quando precisa, um filete de 1 px em `--linha`. Não se envolve conteúdo em caixa por padrão.
- **Marca de canto em L** (herdada da tese): permitida em **um** bloco de destaque por tela, como assinatura. Nunca em todos os cartões.
- **Sombras: nenhuma por padrão.** Só elementos que flutuam (menu, diálogo, aviso) têm uma sombra única e real, mais a borda `--linha-controle`.

## 6. Layout

### 6.1 Proibido
- **Três cartões arredondados em fila.** Nem três blocos iguais lado a lado como estrutura de seção.
- **Hero com tudo centralizado.** Texto de abertura é alinhado à esquerda.
- **Sombra translúcida de 10% em todo elemento.**
- Bordas e caixas em tudo, como substituto de hierarquia.
- Ícone dentro de círculo colorido como decoração.
- Cartão com ícone, título e frase curta repetido em grade.

### 6.2 Preferido
- Colunas **assimétricas** (por exemplo 5/7 ou 4/8), com o número grande de um lado e a explicação do outro.
- **Número gigante** como protagonista de cada tela de resultado, com o rótulo em mono por cima.
- **Tabela** como padrão para dado denso: cabeçalho em Rótulo, linha de 48 px, números alinhados à direita e tabulares.
- Texto alinhado à esquerda, com recuos que repetem a grade de 8 px.
- **Mobile primeiro** para o fluxo do mecânico: uma coluna, ação principal fixa no rodapé, alvos de 48 px.

## 7. Conteúdo

- Todo texto em **português do Brasil**, com acentuação completa.
- **Conteúdo real e específico.** Nunca "Lorem ipsum", "Recurso um" nem "Item de exemplo". Dados de demonstração usam placas, nomes e serviços plausíveis, e são marcados como ilustrativos.
- Fala-se em **reais e em resultado**, nunca em "inteligência artificial" como argumento.
- **Honestidade do funil (RN-02):** "detectado" e "realizado" têm tratamento visual **diferente e nunca se somam**. "Realizado sem evidência" aparece como "declarado" (RN-26).
- Mensagens de erro dizem o que aconteceu e o que fazer, sem culpar a pessoa.
- Rótulo de botão diz o resultado ("Enviar orçamento pelo WhatsApp"), nunca "Enviar" ou "OK" soltos.

## 8. Componentes

### 8.1 O que existe hoje

Referência viva em `/design`. Antes de criar qualquer componente, confira esta lista.

| Componente | Caminho |
|---|---|
| Botão (primário, secundário, texto) e `BotaoLink` | `@/components/ui/button` |
| Botão de envio de formulário, com estado de espera | `@/components/ui/botao-de-envio` |
| Cartão (`Cartao`, `TituloDoCartao`, `CorpoDoCartao`, `AcoesDoCartao`) | `@/components/ui/card` |
| Selo | `@/components/ui/badge` |
| Aviso em linha | `@/components/ui/alert` |
| Campo de texto e área de texto | `@/components/ui/input` |
| Campo com rótulo, dica e erro (`Campo`) | `@/components/ui/field` |
| Seleção nativa | `@/components/ui/select` |
| Caixa de marcar | `@/components/ui/checkbox` |
| Tabela | `@/components/ui/table` |
| Esqueleto | `@/components/ui/skeleton` |
| `Dinheiro`, `Metrica`, `Marca`, `Pagina`, `CabecalhoDaPagina` | `@/components/girax/*` |
| `EstadoVazio` e `EstadoErro` | `@/components/girax/estados` |

Ainda não existem: diálogo, gaveta, abas, dica e menu suspenso. Entram com Radix quando uma tela exigir.

### 8.1.1 Histórico: o inventário inicial
O inventário estava vazio no início da fase visual.

### 8.2 O que será instalado, e só quando a primeira tela precisar
Base: **shadcn/ui** sobre Radix, com Tailwind 4, **reestilizado pelos tokens acima** (raio de 2 px, sem sombra, sem anel azul). Dependências novas: `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge` e `lucide-react`.

| Primitivo | Caminho de import | Observação |
|---|---|---|
| Utilitário `cn` | `@/lib/utils` | Junta classes sem conflito |
| Botão | `@/components/ui/button` | **Um único** componente, com variantes. Proibido criar um segundo estilo de botão |
| Campo de texto | `@/components/ui/input` | Borda `--linha-controle` |
| Rótulo | `@/components/ui/label` | Sempre ligado ao campo |
| Área de texto | `@/components/ui/textarea` | |
| Seleção | `@/components/ui/select` | |
| Caixa de marcar | `@/components/ui/checkbox` | |
| Diálogo | `@/components/ui/dialog` | Confirmações |
| Gaveta | `@/components/ui/sheet` | Menu e filtros no celular |
| Abas | `@/components/ui/tabs` | |
| Tabela | `@/components/ui/table` | Padrão para dado denso |
| Selo | `@/components/ui/badge` | Estados do funil |
| Esqueleto | `@/components/ui/skeleton` | Carregamento |
| Dica | `@/components/ui/tooltip` | |
| Menu | `@/components/ui/dropdown-menu` | |

Ícones: apenas **lucide-react**, traço de 1,5 px, tamanho 16 ou 24, nunca coloridos por decoração.

### 8.3 Componentes do domínio (a criar, em `@/components/girax/`)

| Componente | Função |
|---|---|
| `Dinheiro` | Mostra centavos formatados, com numeral tabular. Único jeito de exibir valor em reais |
| `Metrica` | Rótulo em mono, número grande e uma linha de contexto |
| `EtapaDoFunil` | Selo de "detectado, qualificado, trabalhado, aprovado, realizado, declarado" |
| `FunilBarras` | O funil do capítulo 07 da tese |
| `EstadoVazio` / `EstadoErro` | Telas sem dado e com falha, com ação clara |
| `SemPermissao` | Quando o papel não pode ver (RN-95) |
| `DadosInsuficientes` | Quando falta amostra (RN-51) |

**Regra de reaproveitamento:** antes de criar qualquer componente, confere esta lista e o diretório `src/components`. Existindo, reutiliza.

## 9. Estados obrigatórios

Toda tela com dado é entregue **com todos** estes estados, não só o caminho feliz:

| Estado | Como se apresenta |
|---|---|
| **Carregando** | Esqueletos na forma exata do conteúdo, sem "spinner" girando sozinho |
| **Vazio** | Diz por que está vazio e qual é a próxima ação (ex.: "Importe um CSV para ver o dinheiro perdido") |
| **Erro** | Texto claro, o que fazer e botão "Tentar de novo" |
| **Texto muito longo** | Corte com reticências em uma linha (nome de cliente, modelo), ou quebra controlada, sem estourar o layout |
| **Sem permissão** | Explica o papel necessário, sem esconder que a área existe |
| **Dados insuficientes** | Dizer "dados insuficientes", nunca chutar (RN-51) |
| **Celular (375 px)** | Reflow próprio: tabela vira lista, barra lateral vira gaveta, sem rolagem horizontal da página |

## 10. Movimento e acessibilidade

- Transições curtas (120 a 200 ms), só para estado (foco, abertura). Sem animação decorativa.
- `prefers-reduced-motion` respeitado.
- Foco sempre visível: anel de 2 px em `--acento`, afastado 2 px.
- Tudo operável por teclado. Cor nunca é a única pista (estado sempre tem texto ou ícone).
- Alvos de toque de 48 px. Contraste conforme a seção 4.2.
- `<html lang="pt-BR">`.

## 11. Processo da fase visual

1. **Este documento aprovado.** Sem aval, nenhuma tela.
2. **Direção, fontes e cores confirmadas** (seções 2 a 4) e o scaffold limpo: Geist e `Arial` removidos, tokens e fontes em `globals.css` e `layout.tsx`.
3. **Inventário de componentes** conferido antes de cada tela. Instalar só o primitivo que a tela exige.
4. **Cada tela cobre todos os estados** da seção 9, inclusive o celular.
5. **Verificação com captura de tela:** compara-se com a referência, lista-se o diff por **espaçamento, hierarquia, tamanho e alinhamento**, corrige-se só o que difere e mostra-se **antes e depois**. Nunca "ficou bom" sem imagem.
6. Cada peça é um commit curto.

## 11.1 Ajustes feitos durante a construção

Dois pontos em que a prática pediu algo diferente do que este documento previa. Ficam registrados aqui para o texto continuar sendo a lei.

1. **shadcn/ui sem o CLI.** O CLI escreveria classes como `bg-primary`, que não existem na nossa paleta zerada, e traria tokens próprios por cima dos nossos. Os componentes seguem o mesmo padrão (`cva` + `cn`, em `@/components/ui/*`), mas são escritos sobre os nossos tokens. Primitivos de interação mais complexa, como diálogo e menu, usarão Radix quando forem necessários.
2. **O número em Display encolhe para caber.** O valor principal do relatório (144 px) não cabia na coluna e invadia a vizinha. Agora o tamanho é `min(144 px, largura disponível ÷ nº de caracteres)`, então **nunca passa de 144 px**, mas diminui em valores longos. É o componente `Metrica`, com a propriedade `caracteres`.

3. **Cartão existe, com regra.** O `Cartao` (`@/components/ui/card`) agrupa **um** bloco: formulário, painel de detalhe, resumo. Raio de 2 px, um filete, sem sombra. A marca em L (`destaque`) fica em no máximo um por tela. Continua proibida a fileira de cartões iguais.
4. **Marca com o nome (wordmark) em 24 px.** O lockup `MarcaComNome` é um ativo de marca, não texto de interface, então não segue a escala de 12 / 16 / 48 / 144.
5. **Navegação do app.** Menu lateral de 240 px no computador (item ativo com filete âmbar) e barra fixa inferior de 64 px no celular, com alvos de 48 px. Só texto em mono, sem ícones: a identidade é tipográfica.

A verificação por captura de tela, no processo da seção 11, achou mais três defeitos na primeira tela: o estouro acima, o selo "dados de exemplo" repetido no cabeçalho e o botão "Analisar outro arquivo" duplicado no estado vazio. Os três foram corrigidos.

## 12. Decisões em vigor

Estas cinco decisões ficaram em aberto na aprovação. Seguem as propostas deste documento, e qualquer uma pode ser revista.

1. **Escala 12 / 16 / 48 / 144**, sem degrau intermediário. Um degrau de 24 px só entra se um caso real pedir, e antes de entrar no código.
2. **Tema** segue o sistema (`prefers-color-scheme`) e aceita `data-theme` para troca manual. A tela de troca ainda não existe.
3. **Componentes no padrão shadcn/ui**, escritos sobre os nossos tokens (ver 11.1).
4. **Primeira tela:** o relatório de receita perdida (diagnóstico de venda, Sprint 1).
5. **Marca de canto em L:** assinatura de um bloco por tela, no máximo.
