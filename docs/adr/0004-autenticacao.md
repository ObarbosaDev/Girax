# ADR 0004 · Autenticação e membros

**Status:** aceita

## Contexto
O sistema precisa de login seguro para donos, gerentes, consultores e mecânicos, com vínculo a uma ou mais unidades e papéis diferentes em cada uma. Autenticação é uma área em que erro caseiro custa caro, então a regra é não inventar criptografia nem gestão de sessão.

## Decisão
- **Biblioteca: Better Auth** (versão 1.7), com adaptador Drizzle sobre o nosso PostgreSQL. Está mantida ativamente, é TypeScript e guarda tudo no nosso banco, sem serviço externo.
- **Login por e-mail e senha**, com senha de no mínimo 10 caracteres e hash feito pela biblioteca.
- **Sessão por cookie** `httpOnly`, validada no servidor a cada requisição.
- **Identidade reaproveita as nossas tabelas**: `usuarios`, `sessoes`, `contas` e `verificacoes`, com IDs em UUID e nomes em português. Nenhuma tabela de identidade duplicada.
- **A unidade ativa nunca é confiada ao navegador.** Ela chega por cookie, mas o servidor confere em `membros` se aquele usuário pertence à unidade, em toda requisição.
- **Operações que cruzam unidades são funções do banco com `SECURITY DEFINER`**, com uma superfície mínima e `EXECUTE` só para o papel `girax_app`:
  - `cadastrar_organizacao`: cria organização, unidade e o vínculo de dono, de uma vez.
  - `aceitar_convite`: consome um convite e cria o vínculo.
  O aplicativo não recebe permissão de gravar nas tabelas `organizacoes`, `unidades` e `membros` diretamente.
- **Convites guardam só o hash do token.** Quem lê o banco não consegue usar um convite.
- **Permissões por papel** ficam num módulo puro e testado (`src/modules/acesso`), seguindo `docs/REGRAS.md`, seção 11.

## Como foi implementado
- `src/lib/auth`: configuração do Better Auth com o mapeamento para as tabelas em português e IDs em UUID.
- `src/app/api/auth/[...todos]`: rota que expõe cadastro, login e logout. A autenticação é criada sob demanda, então o build não exige variáveis de ambiente.
- `src/modules/acesso`: permissões por papel (`permissoes.ts`), token e expiração de convite (`convite.ts`) e o serviço de cadastro, unidade ativa e convites (`servico.ts`).
- Migração `0004`: as funções seguras e o RLS de `convites`. `convites` usa `ENABLE` sem `FORCE`, porque as funções, que rodam como dono, precisam localizar o convite pelo token antes de conhecer a unidade.
- Testes: 13 de login contra o PostgreSQL real, 15 das funções seguras e 15 do serviço, mais 40 unitários de permissões e convites.

## Ainda não existe
Telas de cadastro, login e convite (entram na fase visual), alteração e remoção de membros (RN-91), verificação de e-mail e recuperação de senha.

## Alternativas consideradas
- **Supabase Auth:** boa, mas prenderia a identidade a um fornecedor e separaria os usuários do nosso banco, complicando o RLS.
- **Auth.js (next-auth v4):** sem evolução recente.
- **Lucia:** descontinuada.
- **Autenticação própria:** risco alto e nenhum ganho para o negócio.

## Limitações conhecidas
- **Verificação de e-mail desligada por enquanto**, porque ainda não há provedor de e-mail (decisão pendente em `docs/INFRA.md`). Efeito: qualquer pessoa pode se cadastrar com qualquer e-mail. O cadastro só cria uma organização nova e vazia, então o dano é limitado, e o convite exige o token. **Ligar a verificação antes do primeiro cliente real.**
- **Recuperação de senha** depende do mesmo provedor de e-mail. Até lá, o fundador redefine a senha manualmente a pedido.
- **Limite de tentativas de login** usa o armazenamento em memória da biblioteca, que não vale para várias instâncias. Antes de escalar, mover para o banco.
- **Autenticação em dois fatores** fica para depois do beta.

## Consequências
Login e vínculos ficam no nosso banco, sob as mesmas migrações e backups. O custo é depender de uma biblioteca externa jovem, mitigado por testes de integração que provam o comportamento esperado a cada atualização.
