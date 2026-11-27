import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioEntrar } from "../formularios";
import { RedirecionarSeLogado } from "../redirecionar-se-logado";

export const metadata: Metadata = { title: "Entrar · Girax" };

export default function PaginaEntrar() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirecionarSeLogado />
      </Suspense>
      <FormularioEntrar />
    </>
  );
}
