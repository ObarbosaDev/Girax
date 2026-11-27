import { redirect } from "next/navigation";
import { obterUsuario } from "@/lib/sessao";

/**
 * Quem já está logado não precisa ver a tela de entrada. Lê a sessão, então fica atrás de um
 * <Suspense> e não impede que o formulário seja pré-renderizado.
 */
export async function RedirecionarSeLogado() {
  if (await obterUsuario()) {
    redirect("/app");
  }
  return null;
}
