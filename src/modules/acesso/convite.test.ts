import { describe, expect, it } from "vitest";
import { DIAS_DE_VALIDADE_DO_CONVITE, expiracaoDoConvite, gerarTokenConvite, hashDoToken } from "./convite";

describe("gerarTokenConvite", () => {
  it("gera um token e o hash correspondente", () => {
    const { token, hash } = gerarTokenConvite();
    expect(hashDoToken(token)).toBe(hash);
  });

  it("o hash nunca é igual ao token nem o contém", () => {
    const { token, hash } = gerarTokenConvite();
    expect(hash).not.toBe(token);
    expect(hash).not.toContain(token);
  });

  it("o hash é SHA-256 em hexadecimal (64 caracteres)", () => {
    expect(gerarTokenConvite().hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("o token tem entropia suficiente e usa só caracteres seguros para URL", () => {
    const { token } = gerarTokenConvite();
    expect(token.length).toBeGreaterThanOrEqual(43); // 32 bytes em base64url
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("nunca repete o token", () => {
    const tokens = new Set(Array.from({ length: 1000 }, () => gerarTokenConvite().token));
    expect(tokens.size).toBe(1000);
  });
});

describe("hashDoToken", () => {
  it("é determinístico", () => {
    expect(hashDoToken("abc")).toBe(hashDoToken("abc"));
  });

  it("muda com qualquer alteração do token", () => {
    expect(hashDoToken("abc")).not.toBe(hashDoToken("abd"));
  });

  it("bate com um valor SHA-256 conhecido", () => {
    expect(hashDoToken("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("RN-93 · expiração do convite", () => {
  it("vale 7 dias por padrão", () => {
    expect(DIAS_DE_VALIDADE_DO_CONVITE).toBe(7);
  });

  it("calcula a expiração a partir do momento informado", () => {
    const agora = new Date("2026-11-27T12:00:00.000Z");
    expect(expiracaoDoConvite(agora).toISOString()).toBe("2026-12-04T12:00:00.000Z");
  });

  it("não altera a data recebida", () => {
    const agora = new Date("2026-11-27T12:00:00.000Z");
    expiracaoDoConvite(agora);
    expect(agora.toISOString()).toBe("2026-11-27T12:00:00.000Z");
  });

  it("aceita outra validade", () => {
    const agora = new Date("2026-11-27T00:00:00.000Z");
    expect(expiracaoDoConvite(agora, 1).toISOString()).toBe("2026-11-28T00:00:00.000Z");
  });

  it("recusa validade que não é um número positivo de dias", () => {
    const agora = new Date();
    expect(() => expiracaoDoConvite(agora, 0)).toThrow(RangeError);
    expect(() => expiracaoDoConvite(agora, -1)).toThrow(RangeError);
    expect(() => expiracaoDoConvite(agora, Number.NaN)).toThrow(RangeError);
  });
});
