import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

// A autenticação é criada sob demanda, para o build não exigir variáveis de ambiente.
export function GET(requisicao: Request) {
  return toNextJsHandler(getAuth()).GET(requisicao);
}

export function POST(requisicao: Request) {
  return toNextJsHandler(getAuth()).POST(requisicao);
}
