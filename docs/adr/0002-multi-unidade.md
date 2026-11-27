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

## Como foi implementado
- A aplicação abre uma transação e informa a unidade com `set_config('app.unidade_id', ..., true)`. O valor vale só dentro da transação. O helper `comUnidade` (`src/db/index.ts`) faz isso, e todo acesso a dados de negócio passa por ele.
- Políticas RLS em `clientes` e `veiculos` comparam `unidade_id` com a unidade da transação. Sem unidade informada, nenhuma linha é visível.
- `FORCE ROW LEVEL SECURITY` faz a regra valer também para o dono das tabelas, quando ele não é superusuário.
- A aplicação se conecta com o papel `girax_app`, sem poder de superusuário, sem `BYPASSRLS` e com privilégios mínimos. As migrações usam outro papel, o dono do banco.
- Chaves estrangeiras compostas `(id, unidade_id)` impedem que um registro aponte para dado de outra unidade, por exemplo um veículo ligado a um cliente alheio.
- 16 testes de integração provam o comportamento contra um PostgreSQL real.

## Limitações conhecidas
- As tabelas de identidade (`organizacoes`, `unidades`, `usuarios`, `membros`) ainda não têm RLS: a aplicação só lê essas tabelas, e as grava o dono do banco. Isso será revisto junto com o login, que precisa consultar os vínculos de um usuário antes de saber a unidade.
- O Passport do veículo, portável entre oficinas (RN-61), exigirá um desenho próprio. Hoje o veículo pertence a uma unidade.
- Em produção, o dono das tabelas **não deve ser superusuário**, porque superusuário ignora RLS mesmo com `FORCE`.

## Consequências
Cada consulta passa por um contexto de unidade. O custo é um pouco mais de cuidado ao escrever consultas, em troca de segurança por construção.
