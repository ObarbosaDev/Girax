# Girax

Infraestrutura de receita para o aftermarket automotivo.

A Girax é uma camada de inteligência que se instala sobre o sistema que a oficina ou a concessionária já usa e mostra, em reais, onde o dinheiro está escapando entre o diagnóstico e o pagamento: orçamentos não aprovados, clientes que não voltam, margem perdida e retrabalho.

## Documentação

| Documento | Para quê |
|---|---|
| [Modelo de negócio](docs/NEGOCIO.md) | Quem paga, como cobramos e a economia da unidade |
| [Regras de negócio](docs/REGRAS.md) | As regras do produto, com código (RN-xx) |
| [Escopo](docs/ESCOPO.md) | O que está dentro e fora do produto |
| [Diagnóstico](docs/DIAGNOSTICO.md) | A ferramenta de venda: relatório de receita perdida a partir de um CSV |
| [Design](DESIGN.md) | Regras visuais: tipografia, cor, espaço, componentes e estados |
| [Metodologia](docs/METODOLOGIA.md) | Fases, definição de pronto e uso do git |
| [Estratégia de testes](docs/TESTES.md) | Como garantimos que as regras de dinheiro estão certas |
| [Infraestrutura](docs/INFRA.md) | Ambientes, banco, deploy, backup, segurança e monitoramento |
| [Decisões técnicas](docs/adr) | Por que cada escolha foi feita |

## Estado atual

Fase 0, de fundação, com a primeira fatia do app funcionando de ponta a ponta. O roteiro completo das fases está em [Metodologia](docs/METODOLOGIA.md).

| Rota | O que é |
|---|---|
| `/` | Landing page: o problema, como funciona, o funil honesto e as placas |
| `/cadastrar`, `/entrar`, `/comecar` | Criar conta, entrar e abrir a oficina (cria a organização e a unidade, e você vira dono) |
| `/app` | Painel da unidade |
| `/app/veiculos` e `/app/veiculos/novo` | Lista com busca por placa ou cliente, e registro de veículo (com cliente opcional) |
| `/diagnostico` | Relatório de receita perdida a partir de um CSV, lido no navegador |
| `/design` | Referência viva dos componentes |

Ainda não existe: orçamento, aprovação pelo cliente, fila de oportunidades, convite de membros pela tela, verificação de e-mail e recuperação de senha.

## Princípios

- **Honestidade do funil:** valor detectado nunca é receita. Só o realizado conta.
- **Dinheiro sempre em centavos inteiros**, nunca em ponto flutuante.
- **Isolamento entre unidades** garantido no banco de dados.
- **Escopo protegido:** a Girax não é um ERP.

## Tecnologia

TypeScript, Next.js, React, Tailwind, PostgreSQL e Drizzle. Testes com Vitest.

## Como rodar

Requisitos: Node.js 22 ou superior e Docker.

```bash
npm install
cp .env.example .env.local      # variáveis de ambiente (o .env.local não vai para o git)
docker compose up -d            # banco PostgreSQL local, na porta 5433
npm run db:migrar               # cria as tabelas
npm run dev
```

Abra `http://localhost:3000`.

O banco local cria dois papéis: `girax` (dono, usado só nas migrações) e `girax_app` (usado pelo aplicativo, que obedece ao isolamento por unidade). Também cria o banco `girax_teste`, recriado do zero a cada rodada de testes de integração.

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | Análise de código |
| `npm run typecheck` | Checagem de tipos |
| `npm test` | Testes unitários |
| `npm run test:integracao` | Testes de integração, contra o banco `girax_teste` |
| `npm run db:generate` | Gera uma migração a partir do schema |
| `npm run db:migrar` | Aplica as migrações no banco local |

## Pastas

```
src/app/        telas e rotas
src/modules/    domínios do negócio
src/db/         banco de dados
src/lib/        utilitários compartilhados
docs/           documentação
marketing/      vídeo-pitch e material de divulgação
```

## Contribuindo

- Um commit por coisa feita, curto, em português, no formato `tipo: descrição`. Tipos: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`.
- Antes de commitar, rode `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`.
- Regra de negócio nova ou alterada exige atualizar [Regras de negócio](docs/REGRAS.md) e ter teste.
- Nunca versionar segredos. Variáveis de ambiente ficam em `.env.local`, que é ignorado pelo git.

## Licença

Software proprietário. Todos os direitos reservados.
