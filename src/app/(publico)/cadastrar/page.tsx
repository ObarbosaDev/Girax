import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioCadastrar } from "../formularios";
import { RedirecionarSeLogado } from "../redirecionar-se-logado";

export const metadata: Metadata = { title: "Criar conta · Girax" };

export default function PaginaCadastrar() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirecionarSeLogado />
      </Suspense>
      <FormularioCadastrar />
    </>
  );
}
