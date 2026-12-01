import type { Metadata } from "next";
import { Suspense } from "react";
import { exigirUsuario } from "@/lib/sessao";
import { FormularioComecar } from "../formularios";

export const metadata: Metadata = { title: "Sua oficina | Girax" };

/** Só quem está logado chega aqui. A sessão é lida atrás de <Suspense>, como exige o Cache Components. */
async function ExigirLogin() {
  await exigirUsuario();
  return null;
}

export default function PaginaComecar() {
  return (
    <>
      <Suspense fallback={null}>
        <ExigirLogin />
      </Suspense>
      <FormularioComecar />
    </>
  );
}
