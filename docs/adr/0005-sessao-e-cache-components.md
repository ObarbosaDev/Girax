# ADR 0005 · Sessão no Next com Cache Components

**Status:** aceita

## Contexto
O projeto usa `cacheComponents` do Next 16. Com ele, ler o usuário logado (cookies e cabeçalhos) só é possível em tempo de requisição, e o que depende disso não entra na casca estática da página. Além disso, aparecem armadilhas que só se descobrem testando com o navegador.

## Decisões

1. **A sessão é lida atrás de um `<Suspense>`.** O layout da área logada (`src/app/app/layout.tsx`) só monta a casca estática e coloca a leitura da sessão dentro de um componente com `<Suspense>` e um quadro de carregamento com a forma da casca. Ler `cookies()` ou `headers()` fora de uma fronteira é erro de build.
2. **Toda ação refaz o login, o vínculo e a permissão.** Proteger só o layout não protege as ações: uma ação do servidor pode ser chamada de fora da tela. Por isso `exigirContexto()` roda dentro de cada ação (RN-94 e RN-95).
3. **Ler cookie pelo cabeçalho, não por `cookies()`.** No Next 16.4, quando uma ação lê `cookies()` e devolve estado (em vez de redirecionar), a renderização seguinte estoura com `Invariant: Received an underlying cookies object...`. A leitura da unidade ativa passa por `extrairCookie` (`src/lib/cookies.ts`), que lê o cabeçalho `Cookie`. **Escrever** continua com `cookies().set`.
4. **Ações que terminam em erro devolvem estado; as que terminam em sucesso redirecionam.** O estado carrega as mensagens por campo e os valores digitados, nunca a senha.
5. **Funções auxiliares não ficam em arquivos `"use server"`.** Todo `export` desses arquivos vira uma ação chamável pelo cliente. `guardarUnidadeAtiva` mora em `src/lib/sessao.ts`.
6. **`export const instant = false` na área logada.** É a saída prevista no guia de autenticação com Cache Components. Consequência: a navegação para dentro do app espera o servidor em vez de ser instantânea.

## Alternativas consideradas
- **`use cache: private` para a sessão**, que deixaria o app shell pré-carregado. Fica como melhoria futura, depois que o app tiver mais telas.
- **Proteger rotas por `proxy.ts`.** Não basta sozinho, porque o guia pede a checagem perto do dado, e a ação precisa se proteger de qualquer modo.

## Consequências
- Navegar entre telas do app tem uma pequena espera do servidor.
- A mensagem de erro de login é a mesma para e-mail inexistente e senha errada, para não revelar quais e-mails têm conta.
- O cadastro também não revela se o e-mail já existe.

## Pendências
- Limite de tentativas de login no banco, em vez de em memória (ADR 0004).
- Verificação de e-mail e recuperação de senha.
