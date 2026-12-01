import type { Metadata } from "next";
import { Diagnostico } from "./diagnostico";

export const metadata: Metadata = {
  title: "Diagnóstico de receita perdida | Girax",
  description: "Descubra, em reais, quanto dinheiro está parado entre o orçamento e o pagamento na sua oficina.",
};

export default function PaginaDoDiagnostico() {
  return <Diagnostico />;
}
