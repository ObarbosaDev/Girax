# Infraestrutura

> Status: plano. Itens marcados com **decisão pendente** viram um ADR antes de serem construídos.

## Objetivos

- Custo fixo perto de zero no início, sem abrir mão de segurança.
- Nenhum bloqueio com um fornecedor: tudo roda em container e o banco é PostgreSQL padrão.
- Recuperação garantida: backup que foi testado, não apenas configurado.

## Ambientes

| Ambiente | Para quê | Banco |
|---|---|---|
| **Local** | Desenvolvimento | PostgreSQL em container (Docker Compose) |
| **Testes** | CI e testes de integração | PostgreSQL efêmero em container |
| **Homologação** | Validar antes de publicar, com dados fictícios | Instância própria |
| **Produção** | Clientes reais | Instância própria, com backup |

Cada ambiente tem suas próprias variáveis e segredos. Nenhum dado real de produção vai para outro ambiente.

## Banco de dados

- PostgreSQL com migrações versionadas em SQL (Drizzle).
- Isolamento por unidade via RLS (ADR 0002).
- **Decisão pendente:** onde hospedar. Opções: Supabase, Neon, ou PostgreSQL próprio em servidor com Docker. Critérios: custo, backup automático, região no Brasil, facilidade de sair.

## Hospedagem do app

- Imagem Docker única, sem depender de recursos exclusivos de uma plataforma.
- **Decisão pendente:** plataforma (Railway, Fly.io, servidor próprio com Coolify, entre outras). Critérios: custo, região, simplicidade, uso comercial permitido no plano.

## Entrega contínua (CI/CD)

- GitHub Actions: lint, tipos, testes, build e testes de integração em todo pull request.
- Merge só com tudo verde.
- Migrações aplicadas por etapa do pipeline, nunca à mão em produção.

## Segredos e configuração

- Variáveis em `.env.local` (ignorado pelo git) no desenvolvimento e em cofre do provedor em produção.
- Validação das variáveis na inicialização: o app não sobe com configuração faltando.
- Rotação de chaves documentada.

## Backup e recuperação

- Backup diário do banco, com retenção de pelo menos 30 dias.
- **Teste de restauração periódico** em ambiente separado. Backup nunca testado não conta.
- Metas iniciais: perder no máximo 24 horas de dados e voltar ao ar em até 4 horas.

## Arquivos (fotos do diagnóstico)

- Armazenamento de objetos privado, com links temporários assinados.
- Redimensionamento no envio para economizar espaço e dados do mecânico.
- **Decisão pendente:** provedor de armazenamento.

## Segurança

- Autenticação com sessões seguras e senha com hash forte.
- Papéis e permissões conforme `docs/REGRAS.md` (seção 8).
- Cabeçalhos de segurança, limite de requisições e proteção contra abuso nos links públicos de aprovação.
- Links de aprovação com token aleatório e expiração (RN-13).
- Registro de auditoria para ações sensíveis.
- Dependências verificadas no CI.
- LGPD: base legal, opt-out, exportação e anonimização (RN-70 a RN-74).

## Observabilidade

- Registro de erros (Sentry ou equivalente), com dados pessoais removidos.
- Logs estruturados, sem dados pessoais.
- Verificação de saúde do app e do banco, com alerta.
- Métricas de produto separadas de métricas técnicas: as de produto seguem a North Star em `docs/NEGOCIO.md`.

## E-mail e mensagens

- E-mail transacional para convites e recuperação de senha. **Decisão pendente:** provedor.
- WhatsApp: link `wa.me` no início. API oficial só quando houver volume.

## Cobrança

- Pix e cartão. **Decisão pendente:** provedor de cobrança recorrente.

## Ordem de montagem

1. Banco local em Docker Compose e migrações.
2. CI com lint, tipos, testes e build.
3. Autenticação e isolamento por unidade, com os testes de isolamento.
4. Homologação e produção, depois que os ADRs de hospedagem estiverem decididos.
5. Backup com teste de restauração, antes do primeiro cliente real.
6. Monitoramento e alertas, antes do primeiro cliente real.
