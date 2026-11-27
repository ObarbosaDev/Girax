import type { Metadata } from "next";
import { Aviso } from "@/components/ui/alert";
import { BotaoLink } from "@/components/ui/button";
import { CabecalhoDaPagina, Pagina } from "@/components/girax/pagina";
import { exigirContexto } from "@/lib/sessao";
import { podeExecutar } from "@/modules/acesso/permissoes";
import { FormularioVeiculo } from "../formulario-veiculo";

export const metadata: Metadata = { title: "Registrar veículo · Girax" };

export default async function PaginaNovoVeiculo() {
  const { unidade } = await exigirContexto();

  return (
    <Pagina>
      <CabecalhoDaPagina rotulo="Veículos" titulo="Registrar veículo" />
      {podeExecutar(unidade.papel, "registrar_veiculo_diagnostico") ? (
        <div className="max-w-[640px]">
          <FormularioVeiculo />
        </div>
      ) : (
        <div className="flex max-w-[56ch] flex-col gap-3">
          <Aviso tom="atencao" titulo="Sem permissão">
            Seu papel nesta unidade não permite registrar veículos.
          </Aviso>
          <div>
            <BotaoLink href="/app/veiculos" variante="secundario">
              Voltar para os veículos
            </BotaoLink>
          </div>
        </div>
      )}
    </Pagina>
  );
}
