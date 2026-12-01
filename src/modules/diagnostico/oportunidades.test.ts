import { describe, expect, it } from "vitest";
import type { Oportunidade } from "./analisar";
import { contarPorAba, filtrar, linkDoWhatsApp, mensagemDeWhatsApp, ordenar } from "./oportunidades";

function op(parcial: Partial<Oportunidade> = {}): Oportunidade {
  return {
    tipo: "orcamento_perdido",
    motivo: "recusado",
    placa: "ABC1D23",
    cliente: "Maria Souza",
    telefone: "(27) 99876-5432",
    servico: "Freios",
    valor: 100_000,
    estimativa: false,
    idadeEmDias: 30,
    temContato: true,
    linha: 2,
    ...parcial,
  };
}

const LISTA: Oportunidade[] = [
  op({ placa: "AAA1A11", valor: 500_000, idadeEmDias: 10 }),
  op({ placa: "BBB2B22", valor: 900_000, idadeEmDias: 90, cliente: "João Pereira", servico: "Suspensão" }),
  op({ placa: "CCC3C33", tipo: "retorno_vencido", motivo: "revisao_vencida", estimativa: true, valor: 30_000, idadeEmDias: 260 }),
  op({ placa: "DDD4D44", temContato: false, telefone: undefined, cliente: undefined, valor: 150_000, idadeEmDias: 45 }),
];

describe("filtrar", () => {
  it("a aba 'todas' devolve tudo", () => {
    expect(filtrar(LISTA, { aba: "todas", busca: "" })).toHaveLength(4);
  });

  it("separa orçamentos perdidos de retornos vencidos", () => {
    expect(filtrar(LISTA, { aba: "orcamentos", busca: "" }).map((o) => o.placa)).toEqual(["AAA1A11", "BBB2B22", "DDD4D44"]);
    expect(filtrar(LISTA, { aba: "retornos", busca: "" }).map((o) => o.placa)).toEqual(["CCC3C33"]);
  });

  it("a aba 'sem telefone' mostra o que falta cadastrar", () => {
    expect(filtrar(LISTA, { aba: "sem_telefone", busca: "" }).map((o) => o.placa)).toEqual(["DDD4D44"]);
  });

  it("busca por placa, sem hífen e em qualquer caixa", () => {
    expect(filtrar(LISTA, { aba: "todas", busca: "bbb-2" }).map((o) => o.placa)).toEqual(["BBB2B22"]);
  });

  it("busca por nome do cliente e por serviço, sem acento", () => {
    expect(filtrar(LISTA, { aba: "todas", busca: "joao" }).map((o) => o.placa)).toEqual(["BBB2B22"]);
    expect(filtrar(LISTA, { aba: "todas", busca: "suspensao" }).map((o) => o.placa)).toEqual(["BBB2B22"]);
  });

  it("combina aba e busca", () => {
    expect(filtrar(LISTA, { aba: "retornos", busca: "AAA" })).toEqual([]);
  });

  it("não altera a lista recebida", () => {
    const copia = JSON.stringify(LISTA);
    filtrar(LISTA, { aba: "retornos", busca: "x" });
    expect(JSON.stringify(LISTA)).toBe(copia);
  });
});

describe("contarPorAba", () => {
  it("conta cada aba sobre a lista inteira, ignorando a busca", () => {
    expect(contarPorAba(LISTA)).toEqual({ todas: 4, orcamentos: 3, retornos: 1, sem_telefone: 1 });
  });

  it("lista vazia dá zero em tudo", () => {
    expect(contarPorAba([])).toEqual({ todas: 0, orcamentos: 0, retornos: 0, sem_telefone: 0 });
  });
});

describe("ordenar", () => {
  it("por valor, do maior para o menor", () => {
    expect(ordenar(LISTA, "valor", "desc").map((o) => o.placa)).toEqual(["BBB2B22", "AAA1A11", "DDD4D44", "CCC3C33"]);
  });

  it("por valor, do menor para o maior", () => {
    expect(ordenar(LISTA, "valor", "asc")[0].placa).toBe("CCC3C33");
  });

  it("por idade, da mais antiga para a mais recente", () => {
    expect(ordenar(LISTA, "idade", "desc").map((o) => o.idadeEmDias)).toEqual([260, 90, 45, 10]);
  });

  it("no empate, mantém uma ordem estável pela placa", () => {
    const empate = [op({ placa: "ZZZ9Z99", valor: 1 }), op({ placa: "AAA1A11", valor: 1 })];
    expect(ordenar(empate, "valor", "desc").map((o) => o.placa)).toEqual(["AAA1A11", "ZZZ9Z99"]);
  });

  it("não altera a lista recebida", () => {
    const copia = JSON.stringify(LISTA);
    ordenar(LISTA, "valor", "asc");
    expect(JSON.stringify(LISTA)).toBe(copia);
  });
});

describe("mensagemDeWhatsApp", () => {
  it("orçamento perdido: cita o primeiro nome, a unidade, o serviço, a placa e o valor", () => {
    const m = mensagemDeWhatsApp(op({ valor: 128_050 }), "Auto Center Vitória");
    expect(m).toContain("Olá, Maria!");
    expect(m).toContain("Auto Center Vitória");
    expect(m).toContain("Freios");
    expect(m).toContain("ABC1D23");
    expect(m).toMatch(/R\$\s?1\.280,50/);
  });

  it("retorno vencido: fala em meses desde a última revisão, sem citar valor", () => {
    const m = mensagemDeWhatsApp(
      op({ tipo: "retorno_vencido", motivo: "revisao_vencida", estimativa: true, idadeEmDias: 260, valor: 76_500 }),
      "Auto Center Vitória",
    );
    expect(m).toContain("8 meses");
    expect(m).not.toMatch(/R\$/);
  });

  it("sem nome do cliente, não inventa um", () => {
    const m = mensagemDeWhatsApp(op({ cliente: undefined }), "Oficina");
    expect(m.startsWith("Olá!")).toBe(true);
  });

  it("sem serviço informado, fala em 'serviço'", () => {
    expect(mensagemDeWhatsApp(op({ servico: undefined }), "Oficina")).toContain("serviço");
  });
});

describe("linkDoWhatsApp", () => {
  it("monta o link com o DDI 55 e a mensagem codificada", () => {
    const l = linkDoWhatsApp("(27) 99876-5432", "Olá, tudo bem?");
    expect(l).toBe("https://wa.me/5527998765432?text=Ol%C3%A1%2C%20tudo%20bem%3F");
  });

  it("não repete o DDI quando já vem com 55", () => {
    expect(linkDoWhatsApp("+55 27 99876-5432", "x")).toContain("wa.me/5527998765432");
  });

  it("aceita telefone fixo, com 10 dígitos", () => {
    expect(linkDoWhatsApp("(27) 3322-4455", "x")).toContain("wa.me/552733224455");
  });

  it("sem telefone válido, devolve null: nunca um link quebrado", () => {
    expect(linkDoWhatsApp(undefined, "x")).toBeNull();
    expect(linkDoWhatsApp("", "x")).toBeNull();
    expect(linkDoWhatsApp("99876-5432", "x")).toBeNull();
  });
});
