import { describe, expect, it } from "vitest";
import { ACOES, PAPEIS, podeConvidar, podeExecutar, podeSairDeDono, type Acao, type Papel } from "./permissoes";

// Matriz da RN-95 em docs/REGRAS.md. Cada célula é verificada, nenhuma por amostragem.
const ESPERADO: Record<Acao, Record<Papel, boolean>> = {
  registrar_veiculo_diagnostico: { dono: true, gerente: true, consultor: true, mecanico: true },
  criar_orcamento: { dono: true, gerente: true, consultor: true, mecanico: false },
  trabalhar_oportunidades: { dono: true, gerente: true, consultor: true, mecanico: false },
  editar_cliente: { dono: true, gerente: true, consultor: true, mecanico: false },
  ver_custos_margem: { dono: true, gerente: true, consultor: false, mecanico: false },
  ver_resultados: { dono: true, gerente: true, consultor: false, mecanico: false },
  gerir_membros: { dono: true, gerente: true, consultor: false, mecanico: false },
  gerir_cobranca: { dono: true, gerente: false, consultor: false, mecanico: false },
};

describe("RN-95 · permissões por papel", () => {
  const casos = (Object.keys(ESPERADO) as Acao[]).flatMap((acao) =>
    PAPEIS.map((papel) => [acao, papel, ESPERADO[acao][papel]] as const),
  );

  it.each(casos)("%s · %s → %s", (acao, papel, esperado) => {
    expect(podeExecutar(papel, acao)).toBe(esperado);
  });

  it("a matriz esperada cobre todas as ações existentes", () => {
    expect([...ACOES].sort()).toEqual(Object.keys(ESPERADO).sort());
  });

  it("RN-54 · mecânico e consultor nunca veem custo nem margem", () => {
    expect(podeExecutar("mecanico", "ver_custos_margem")).toBe(false);
    expect(podeExecutar("consultor", "ver_custos_margem")).toBe(false);
  });

  it("só o dono gerencia a cobrança", () => {
    const quemPode = PAPEIS.filter((papel) => podeExecutar(papel, "gerir_cobranca"));
    expect(quemPode).toEqual(["dono"]);
  });

  it("recusa papel desconhecido, falhando fechado", () => {
    expect(podeExecutar("visitante" as Papel, "criar_orcamento")).toBe(false);
  });

  it("recusa ação desconhecida, falhando fechado", () => {
    expect(podeExecutar("dono", "apagar_tudo" as Acao)).toBe(false);
  });
});

describe("RN-92 · quem convida quem", () => {
  const ESPERADO_CONVITE: Record<Papel, Record<Papel, boolean>> = {
    dono: { dono: true, gerente: true, consultor: true, mecanico: true },
    gerente: { dono: false, gerente: false, consultor: true, mecanico: true },
    consultor: { dono: false, gerente: false, consultor: false, mecanico: false },
    mecanico: { dono: false, gerente: false, consultor: false, mecanico: false },
  };

  const casos = PAPEIS.flatMap((quem) =>
    PAPEIS.map((alvo) => [quem, alvo, ESPERADO_CONVITE[quem][alvo]] as const),
  );

  it.each(casos)("%s convida %s → %s", (quem, alvo, esperado) => {
    expect(podeConvidar(quem, alvo)).toBe(esperado);
  });

  it("recusa papéis desconhecidos, falhando fechado", () => {
    expect(podeConvidar("visitante" as Papel, "mecanico")).toBe(false);
    expect(podeConvidar("dono", "visitante" as Papel)).toBe(false);
  });
});

describe("RN-91 · última pessoa dona", () => {
  it("não deixa o único dono sair nem ser rebaixado", () => {
    expect(podeSairDeDono(1)).toBe(false);
  });

  it("permite quando restam outros donos", () => {
    expect(podeSairDeDono(2)).toBe(true);
    expect(podeSairDeDono(5)).toBe(true);
  });

  it("recusa contagem inválida, falhando fechado", () => {
    expect(podeSairDeDono(0)).toBe(false);
    expect(podeSairDeDono(-1)).toBe(false);
    expect(podeSairDeDono(Number.NaN)).toBe(false);
  });
});
