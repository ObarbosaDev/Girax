# Estratégia de testes

O produto trabalha com dinheiro de terceiros. Um valor errado na tela destrói a confiança, então os testes são parte do produto, não um extra.

## Princípios

1. **Toda regra de negócio tem teste.** O nome do teste cita o código da regra (por exemplo, `RN-30`), para ligar `docs/REGRAS.md` ao código.
2. **Regras são funções puras.** Isso as torna fáceis de testar sem banco, rede ou tela.
3. **Teste antes do código** nas regras de dinheiro (TDD).
4. **Nada quebrado entra.** Lint, tipos, testes e build passam antes de qualquer commit e bloqueiam o CI.

## Camadas

| Camada | O que cobre | Ferramenta | Quando roda |
|---|---|---|---|
| **Unitários** | Regras puras: dinheiro, funil, atribuição, margem, retorno | Vitest | A cada commit |
| **Propriedades** | Invariantes (soma nunca perde centavo, margem coerente) com entradas geradas | fast-check | A cada commit |
| **Integração** | Consultas e migrações contra um PostgreSQL real em container | Vitest + Docker | No CI e antes de cada fase |
| **Isolamento** | Prova que uma unidade nunca lê dado de outra (ADR 0002) | Vitest + PostgreSQL | No CI, obrigatório |
| **Ponta a ponta** | Fluxos críticos no navegador, em tela de celular | Playwright | No CI e antes de cada fase |
| **Importação** | CSVs reais e malformados do diagnóstico | Vitest com arquivos de exemplo | A cada commit |

## Fluxos que sempre têm teste ponta a ponta

1. Mecânico cria um orçamento no celular.
2. Cliente abre o link, aprova parte e recusa parte.
3. Itens recusados entram na fila de oportunidades (RN-11).
4. Uma oportunidade avança até "realizado" com evidência (RN-25).
5. Importação de CSV gera o relatório de receita perdida.
6. Usuário de uma unidade não consegue acessar dados de outra.

## Regras de qualidade

- **Cobertura:** o módulo de dinheiro e os módulos de regras exigem 100% dos ramos. A cobertura total não é meta, porque número alto com teste ruim engana.
- **Dados de teste:** usam fábricas e dados fictícios. Nunca dado real de cliente.
- **Testes determinísticos:** sem depender de relógio, aleatoriedade ou ordem. Datas entram como parâmetro.
- **Teste que falha é corrigido ou removido com justificativa.** Nunca ignorado em silêncio.

## O que ainda não está montado

Esta é a estratégia-alvo. Situação atual:

| Camada | Situação |
|---|---|
| Unitários | Montada (`npm test`): 271 testes. Inclui a validação do cadastro de veículo e a leitura de cookies. Resumo do que havia antes: Dinheiro, validação de ambiente, permissões por papel (cada célula da RN-95), convites e o diagnóstico inteiro (leitura, regras RN-84 a RN-89 e dados de exemplo). O motor de análise foi submetido a teste de mutação: 4 bugs injetados de propósito foram todos pegos |
| Integração e isolamento | Montada (`npm run test:integracao`): 75 testes contra PostgreSQL real, incluindo o serviço de veículos (a transação desfaz o cliente quando a placa é recusada, e a busca não trata `%` como curinga). Os 58 anteriores cobrem: Cobrem o isolamento entre unidades, as restrições de integridade, os privilégios do papel da aplicação, as funções seguras de cadastro e convite, o login com sessão e o serviço de acesso |
| Propriedades | Pendente |
| Ponta a ponta | **Pendente, e é a maior lacuna.** O fluxo cadastro, oficina, veículo e lista foi verificado à mão no navegador, não por teste automatizado. Playwright entra a seguir |
| Importação | Pendente, entra com o analisador de CSV |
| CI | Pendente: hoje as verificações rodam à mão antes de cada commit |
