# Metodologia de trabalho

## Princípios

1. **Validar antes de construir demais.** As entrevistas com oficinas acontecem junto com as primeiras sprints, e o que elas mostrarem pode reordenar o trabalho.
2. **Fatias verticais.** Cada sprint entrega algo que funciona de ponta a ponta: tela, regra, banco e teste. Nunca camadas inteiras para integrar depois.
3. **Rigor onde há dinheiro.** Cálculos de funil, margem e recuperação são funções puras com teste. Um valor errado em reais destrói a credibilidade.
4. **O escopo é protegido.** O que entra segue `docs/ESCOPO.md`.
5. **Decisões ficam escritas.** Cada decisão técnica relevante vira um ADR em `docs/adr/`.

## Ritmo

O ritmo é definido pela **qualidade**, não pelo calendário.

- Cada fase dura o tempo necessário: dias ou semanas. Não existe prazo fixo.
- Uma fase só termina quando **todos** os critérios da definição de pronto estão cumpridos.
- Início: escrever o objetivo, o que está dentro e fora da fase e o critério de avanço.
- Fim: demonstrar funcionando (idealmente a um dono de oficina) e registrar o que foi aprendido.
- Cada fase cobre ponta a ponta: ideia, base, construção, testes e infraestrutura. Nenhuma dessas partes fica "para depois".

## Roadmap de fases

| Fase | Entrega | Critério de avanço |
|---|---|---|
| 0 | Fundação: identidade visual, layout, CI, banco, login por unidade, dinheiro, testes de isolamento | Duas oficinas de teste que não enxergam os dados uma da outra |
| 1 | Analisador de CSV e relatório de receita perdida | Relatório gerado com dado real de uma oficina |
| 2 | Veículo e orçamento no celular | Orçamento montado em menos de 1 minuto |
| 3 | Link de aprovação e envio por WhatsApp | Cliente aprova tudo, parte ou recusa |
| 4 | Fila de oportunidades, funil e log de eventos | "Realizado" só aparece com evidência |
| 5 | Dashboard e tela de Resultado | Dono vê o dinheiro recuperado por mês |
| 6 | Beta com 3 oficinas | Recuperação real medida |

Depois: Motor de Margem, Motor de Retorno e Vehicle Passport, na ordem que o beta indicar.

## Definição de pronto

Uma entrega só está pronta quando:

- funciona no celular;
- tem teste nas regras que envolvem dinheiro;
- não quebra o isolamento entre unidades;
- passa em lint, tipos, testes e build;
- está documentada quando muda uma regra de negócio.

## Git

- Um commit por coisa feita, curto, em português, no formato `tipo: descrição`.
- Tipos: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`.
- Uma branch por sprint ou tema, com revisão antes de juntar.
- Repositório privado.

## Estrutura de pastas

```
src/app/        telas e rotas (só orquestram)
src/modules/    um módulo por domínio, com regras puras, serviço e testes
src/db/         schema, migrações e dados de exemplo
src/lib/        dinheiro, tenant, whatsapp, autenticação
docs/           negócio, regras, escopo, metodologia e decisões (adr/)
marketing/      vídeo-pitch e material de divulgação
```

A regra de negócio fica fora das telas. Assim o produto sobrevive a uma troca de framework.
