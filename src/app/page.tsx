export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col justify-between px-2 py-3 md:px-4 md:py-6 lg:px-8">
      <p className="rotulo text-tinta-muda">Fase 0 · fundação</p>

      <div>
        <h1 className="metrica md:display uppercase text-tinta">Girax</h1>
        <p className="mt-3 max-w-[34ch] text-tinta-muda">
          Todo carro que entra numa operação automotiva carrega, junto com o motor, uma quantia que
          ainda não foi cobrada. Existimos para que essa quantia nunca mais escape.
        </p>
      </div>

      <p className="rotulo text-tinta-fraca">Infraestrutura de receita para o aftermarket automotivo</p>
    </main>
  );
}
