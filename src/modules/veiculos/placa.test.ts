import { describe, expect, it } from "vitest";
import { classificarPlaca, formatarPlaca } from "./placa";

describe("classificarPlaca · normalização", () => {
  it("passa para maiúsculas e tira hífen, espaço e símbolos", () => {
    expect(classificarPlaca(" abc-1d23 ").texto).toBe("ABC1D23");
    expect(classificarPlaca("a.b/c 1234").texto).toBe("ABC1234");
  });

  it("limita a sete caracteres", () => {
    expect(classificarPlaca("ABC1D23XYZ").texto).toBe("ABC1D23");
  });

  it("vazio fica vazio, sem tipo", () => {
    expect(classificarPlaca("")).toEqual({ texto: "", tipo: null, valida: false });
    expect(classificarPlaca("---")).toEqual({ texto: "", tipo: null, valida: false });
  });
});

describe("classificarPlaca · o tipo aparece no quinto caractere", () => {
  it("com menos de cinco caracteres ainda não dá para saber", () => {
    for (const parcial of ["A", "AB", "ABC", "ABC1"]) {
      expect(classificarPlaca(parcial).tipo).toBeNull();
    }
  });

  it("quinto caractere número: padrão antigo (prata)", () => {
    expect(classificarPlaca("ABC12").tipo).toBe("antiga");
    expect(classificarPlaca("ABC1234").tipo).toBe("antiga");
  });

  it("quinto caractere letra: Mercosul", () => {
    expect(classificarPlaca("ABC1D").tipo).toBe("mercosul");
    expect(classificarPlaca("ABC1D23").tipo).toBe("mercosul");
  });

  it("o tipo não muda ao completar a placa", () => {
    expect(classificarPlaca("ABC1D").tipo).toBe(classificarPlaca("ABC1D23").tipo);
    expect(classificarPlaca("ABC12").tipo).toBe(classificarPlaca("ABC1234").tipo);
  });
});

describe("classificarPlaca · validade", () => {
  it("placa antiga completa e correta é válida", () => {
    expect(classificarPlaca("ABC1234")).toEqual({ texto: "ABC1234", tipo: "antiga", valida: true });
  });

  it("placa Mercosul completa e correta é válida", () => {
    expect(classificarPlaca("ABC1D23")).toEqual({ texto: "ABC1D23", tipo: "mercosul", valida: true });
  });

  it("incompleta nunca é válida", () => {
    expect(classificarPlaca("ABC12").valida).toBe(false);
    expect(classificarPlaca("ABC1D2").valida).toBe(false);
  });

  it("sete caracteres fora dos dois formatos não é válida, mas ainda tem tipo", () => {
    // 1BC1D23: começa com número. O quinto é letra, então o desenho seria Mercosul, mas a placa não existe.
    const r = classificarPlaca("1BC1D23");
    expect(r.valida).toBe(false);
    expect(r.tipo).toBe("mercosul");
  });

  it("letras onde deveria haver número não é válida", () => {
    expect(classificarPlaca("ABCDE23").valida).toBe(false);
    expect(classificarPlaca("ABC12AB").valida).toBe(false);
  });

  it("Mercosul com número no lugar da letra do meio vira antiga e só vale se tiver 4 dígitos", () => {
    expect(classificarPlaca("ABC1234").valida).toBe(true);
    expect(classificarPlaca("ABC12D3").valida).toBe(false);
  });
});

describe("formatarPlaca", () => {
  it("a antiga ganha hífen depois das letras", () => {
    expect(formatarPlaca("ABC1234", "antiga")).toBe("ABC-1234");
  });

  it("a Mercosul fica corrida", () => {
    expect(formatarPlaca("ABC1D23", "mercosul")).toBe("ABC1D23");
  });

  it("antiga incompleta só põe o hífen quando passa das três letras", () => {
    expect(formatarPlaca("ABC", "antiga")).toBe("ABC");
    expect(formatarPlaca("ABC1", "antiga")).toBe("ABC-1");
    expect(formatarPlaca("AB", "antiga")).toBe("AB");
  });

  it("sem tipo, devolve o texto como está", () => {
    expect(formatarPlaca("ABC1", null)).toBe("ABC1");
  });
});
