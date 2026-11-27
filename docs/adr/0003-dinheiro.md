# ADR 0003 · Dinheiro em centavos

**Status:** aceita

## Contexto
O produto trabalha com valores em reais o tempo todo. Erro de arredondamento ou de soma em ponto flutuante gera número errado na frente do cliente.

## Decisão
- Todo valor é um **inteiro em centavos** (tipo `bigint` no banco e `number` seguro no código).
- A moeda fica explícita por unidade, com BRL como padrão, para permitir expansão sem reescrever.
- Toda conta de dinheiro passa por um módulo único, `src/lib/dinheiro`, com testes.
- Percentuais usam arredondamento definido e documentado (meio para cima).

## Alternativas consideradas
- **Número decimal (`float`):** impreciso.
- **Biblioteca de decimais:** desnecessária enquanto os valores forem inteiros em centavos.

## Consequências
Formatação para exibição acontece só na borda da tela. O restante do sistema nunca vê "reais com vírgula".
