"use client";

import { useFormStatus } from "react-dom";
import { Botao, type PropriedadesDoBotao } from "./button";

/**
 * Botão de enviar formulário. Enquanto a ação roda, fica desabilitado e troca o rótulo,
 * para ninguém enviar duas vezes (DESIGN.md: nada de spinner solto, o texto diz o que acontece).
 */
export function BotaoDeEnvio({
  children,
  textoEnviando = "Enviando…",
  ...resto
}: Omit<PropriedadesDoBotao, "type"> & { textoEnviando?: string }) {
  const { pending } = useFormStatus();
  return (
    <Botao type="submit" disabled={pending} aria-busy={pending} {...resto}>
      {pending ? textoEnviando : children}
    </Botao>
  );
}
