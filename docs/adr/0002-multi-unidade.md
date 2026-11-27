# ADR 0002 · Isolamento entre unidades

**Status:** aceita

## Contexto
Os dados de uma oficina não podem aparecer para outra. Um grupo pode ter várias unidades e precisa de visão consolidada.

## Decisão
- Modelo: **organização** (grupo) tem várias **unidades**; usuários têm papel dentro da unidade.
- Toda tabela de negócio tem `unidade_id`.
- O isolamento é garantido no banco (RLS do PostgreSQL), não só na aplicação.
- Existe um conjunto de testes dedicado que prova que uma unidade não lê dado de outra.

## Alternativas consideradas
- **Filtro apenas na aplicação:** um erro de consulta vaza dados. Risco alto demais para dados de terceiros.
- **Um banco por cliente:** isolamento forte, mas caro de operar sem equipe.

## Consequências
Cada consulta passa por um contexto de unidade. O custo é um pouco mais de cuidado ao escrever consultas, em troca de segurança por construção.
