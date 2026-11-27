/**
 * Lê um cookie do cabeçalho `Cookie` de uma requisição.
 *
 * Por que existe: no Next 16, ler `cookies()` dentro de uma ação e de novo na renderização que vem
 * logo depois (quando a ação devolve estado em vez de redirecionar) quebra com um erro de invariante.
 * Ler o cabeçalho evita o problema. Para ESCREVER cookies, continue usando `cookies().set`.
 */
export function extrairCookie(cabecalho: string | null | undefined, nome: string): string | undefined {
  if (!cabecalho) {
    return undefined;
  }
  for (const parte of cabecalho.split(";")) {
    const posicao = parte.indexOf("=");
    if (posicao < 0) continue;
    if (parte.slice(0, posicao).trim() !== nome) continue;

    const valor = parte.slice(posicao + 1).trim();
    if (valor === "") return undefined;
    try {
      return decodeURIComponent(valor);
    } catch {
      return valor;
    }
  }
  return undefined;
}
