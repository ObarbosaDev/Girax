import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { CascaCarregando, CascaDoApp } from "./casca";

// Área logada: fora dos buscadores.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Toda a área depende da sessão, que só existe em tempo de requisição. Por isso a navegação para
// dentro do app espera o servidor em vez de ser instantânea, e a validação de navegação instantânea
// do Next não tem o que validar aqui. É a saída prevista no guia de autenticação com Cache Components.
// Melhoria futura: ler a sessão com `use cache: private` para o app shell ir pré-carregado.
export const instant = false;

/**
 * A sessão é lida dentro da casca, atrás do <Suspense>: com Cache Components, ler cookies fora de
 * uma fronteira é erro de build. O quadro de carregamento tem a forma da casca.
 */
export default function LayoutDoApp({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<CascaCarregando />}>
      <CascaDoApp>{children}</CascaDoApp>
    </Suspense>
  );
}
