# Proposta visual v3

> Status: **proposta, aguardando aval.** Nada disto foi aplicado ao app. A referência renderizada é [`painel.html`](painel.html), um arquivo único que abre direto no navegador.

## Por que mudar

O visual atual segue o `DESIGN.md` ao pé da letra e ficou correto, mas sem vida: fundo chapado, botões pequenos em mono caixa alta, menu só de texto e nenhum momento de marca. O guia de design usado nesta fase lista esses traços como sinais de template (fundo quase preto com um acento só, rótulos em caixa alta e mono, hierarquia só por filetes).

## Direção

**Painel de instrumentos de luxo.** O nome Girax significa *giro*, e o produto mostra dinheiro. O momento memorável é o dinheiro parado aparecendo num **hodômetro**, com rodas de dígitos que giram ao carregar, ao lado de um mostrador. O resto fica quieto e disciplinado.

## Paleta (regra do fundador: preto, grafite, prata, dourado e branco. Nada colorido)

| Papel | Escuro | Claro |
|---|---|---|
| Fundo | `#0A0B0E` e `#0E1014` | `#EEF0F2` |
| Painel | `#14171C`, `#1B1F25`, `#242932` | `#FFFFFF`, `#F5F6F8` |
| Texto | `#F5F6F7`, prata `#C3CAD2`, `#8B94A0` | `#0B0D10`, `#4A5260`, `#5C6670` |
| Ação | dourado: degradê `#F1D27A` a `#C29A33`, texto `#0A0B0D` | o mesmo |
| Texto dourado | `#E3C46A` | `#7A5A0B` |
| Borda de campo | `#6B7683` | `#8A929C` |

O menu lateral e o painel de instrumentos são **sempre escuros**, em qualquer tema.

**Estado nunca depende de cor.** Com paleta monocromática, o estado vem em ícone e texto: recusado (x), detectado (lupa), estimativa (relógio), realizado (check, selo dourado cheio).

**Exceção declarada:** as placas dos veículos usam as cores reais (faixa azul da Mercosul). Placa é conteúdo, não interface.

### Contraste medido

Escuro: texto 16,6:1, prata 10,9:1, `#8B94A0` 5,9:1, dourado 10,6:1, preto sobre o botão dourado 9,7:1. Claro: texto 19,5:1, `#4A5260` 7,9:1, dourado-escuro 6,4:1. Bordas de campo acima de 3:1 nos dois temas. O branco sobre laranja, da v2, reprovava (3,1:1), mas o laranja saiu.

## Tipografia

- **Big Shoulders** só para números e títulos de impacto (hodômetro, mostrador, títulos de seção).
- **Instrument Sans** para toda a interface, em minúsculas e sem rótulos em caixa alta.
- Mono sai.

## Ícones

Conjunto próprio, no mesmo traço de 1,7 px, em três famílias: **carro** (frente, lado, chave, combustível), **dinheiro** (cédula, moedas, cifrão, alta, recibo, cofre) e **peças** (disco de freio, pneu, vela, pistão, amortecedor, bateria, filtro de óleo, óleo, engrenagem, correia, chave inglesa, escapamento). Cada linha de oportunidade leva o ícone da peça do serviço.

## Placas

Desenhadas por tipo, trocando enquanto se digita (`src/modules/veiculos/placa.ts`):

- **Mercosul** (`ABC1D23`): faixa azul com bandeira, BRASIL e emblema; letras pretas; selo holográfico.
- **Prata, antiga** (`ABC-1234`): metal escovado, caracteres em relevo, moldura e furos de fixação, cidade e UF no topo.
- O quinto caractere decide: número é a prata, letra é a Mercosul. Antes disso a placa fica em branco.

## Referências do fundador e como foram usadas

- Vidro líquido (borda de prata em degradê) nos chips e controles.
- Painel **codado em React** em vez de imagem, para a landing.
- Parallax e revelação de texto no scroll, para a landing.
- Não usados: os vídeos de fundo dos links de exemplo (não são nossos) e o truque da palavra em itálico serifado no título, que o guia de design aponta como sinal de template. O fundo animado será nosso, com o mostrador e as rodas.

## Decisões em aberto

1. Aprovar a direção, a paleta e o conjunto de ícones.
2. Tema padrão: escuro (proposta) ou seguir o sistema.
3. Manter as placas com as cores reais, ou monocromáticas.
4. Chamar a placa antiga de "prata" na interface, como você pediu, ou "cinza", o nome oficial.
5. Depois do aval: aplicar ao app (tokens, componentes, ícones, hodômetro, placa) e construir a landing.
