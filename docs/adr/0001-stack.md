# ADR 0001 · Stack tecnológica

**Status:** aceita

## Contexto
A Girax precisa de um app usado no celular pelo mecânico e no computador pelo dono, com dados relacionais e custo fixo perto de zero. O fundador tem pouco tempo e precisa iterar toda semana com clientes reais.

## Decisão
- **TypeScript** de ponta a ponta.
- **Next.js e React** como PWA mobile-first.
- **PostgreSQL** como banco, acessado por **Drizzle** com migrações em SQL.
- **Zod** para validar toda entrada.
- **Vitest** para as regras de negócio.

## Alternativas consideradas
- **Java com Spring Boot:** forte e maduro, mas exigiria um segundo projeto para o front, dobrando build, deploy e contratos de API.
- **Laravel, Rails e Django:** boas opções de monolito, descartadas por afinidade com a stack que já domino.
- **Firebase:** o dado é relacional e o valor do negócio vem de consultas cruzadas.

## Consequências
Um só idioma e uma só base de código. A regra de negócio fica isolada em `src/modules`, o que permite trocar de linguagem no futuro. Integrações pesadas com sistemas de concessionária podem virar um serviço separado se for preciso.
