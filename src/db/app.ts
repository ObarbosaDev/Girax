import "server-only";
import { criarBanco, type Banco } from "@/db";
import { lerAmbiente } from "@/lib/env";

// Guarda a conexão no escopo global para sobreviver ao recarregamento do servidor de desenvolvimento
// sem abrir uma nova pilha de conexões a cada alteração de arquivo.
const global = globalThis as unknown as { __giraxBanco?: Banco };

/** Banco do aplicativo, conectado com o papel limitado (que obedece ao RLS). Uma só conexão por processo. */
export function obterBanco(): Banco {
  if (!global.__giraxBanco) {
    global.__giraxBanco = criarBanco(lerAmbiente().DATABASE_URL).db;
  }
  return global.__giraxBanco;
}
