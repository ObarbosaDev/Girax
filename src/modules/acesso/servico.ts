import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { comUnidade, type Banco } from "@/db";
import { convites, membros, unidades } from "@/db/schema";
import { expiracaoDoConvite, gerarTokenConvite, hashDoToken } from "./convite";
import { podeConvidar, type Papel } from "./permissoes";

export type CodigoErroAcesso =
  | "sem_vinculo"
  | "sem_permissao"
  | "convite_invalido"
  | "ja_membro"
  | "dados_invalidos";

/** Erro esperado de acesso. A tela decide a mensagem; o código nunca revela detalhes internos. */
export class ErroAcesso extends Error {
  constructor(
    readonly codigo: CodigoErroAcesso,
    mensagem?: string,
  ) {
    super(mensagem ?? codigo);
    this.name = "ErroAcesso";
  }
}

const entradaCadastro = z.object({
  organizacao: z.string().trim().min(1).max(120),
  unidade: z.string().trim().min(1).max(120),
});

const entradaConvite = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  papel: z.enum(["dono", "gerente", "consultor", "mecanico"]),
});

/** Procura o texto de um erro do PostgreSQL, que o Drizzle guarda na causa. */
function textoDoErro(erro: unknown): string {
  const e = erro as Error & { cause?: Error };
  return `${e?.message ?? ""} ${e?.cause?.message ?? ""}`;
}

/** Papel do usuário na unidade, ou `null` se ele não é membro. */
export async function papelNaUnidade(
  db: Banco,
  usuarioId: string,
  unidadeId: string,
): Promise<Papel | null> {
  const [linha] = await db
    .select({ papel: membros.papel })
    .from(membros)
    .where(and(eq(membros.usuarioId, usuarioId), eq(membros.unidadeId, unidadeId)))
    .limit(1);
  return linha?.papel ?? null;
}

/**
 * RN-94: confere no banco que o usuário pertence à unidade e devolve o papel dele.
 * Use em toda requisição. Nunca confie na unidade que o navegador informa.
 */
export async function exigirMembro(db: Banco, usuarioId: string, unidadeId: string): Promise<Papel> {
  const papel = await papelNaUnidade(db, usuarioId, unidadeId);
  if (!papel) {
    throw new ErroAcesso("sem_vinculo");
  }
  return papel;
}

/** Unidades em que o usuário é membro, com o papel dele em cada uma. */
export async function unidadesDoUsuario(
  db: Banco,
  usuarioId: string,
): Promise<{ unidadeId: string; nome: string; papel: Papel }[]> {
  return db
    .select({ unidadeId: unidades.id, nome: unidades.nome, papel: membros.papel })
    .from(membros)
    .innerJoin(unidades, eq(unidades.id, membros.unidadeId))
    .where(eq(membros.usuarioId, usuarioId))
    .orderBy(unidades.nome);
}

/** RN-90: cria organização e unidade, e deixa o usuário como dono. Devolve o ID da unidade. */
export async function cadastrarOrganizacao(
  db: Banco,
  usuarioId: string,
  entrada: { organizacao: string; unidade: string },
): Promise<string> {
  const dados = entradaCadastro.safeParse(entrada);
  if (!dados.success) {
    throw new ErroAcesso("dados_invalidos");
  }
  const resultado = await db.execute<{ cadastrar_organizacao: string }>(
    sql`select cadastrar_organizacao(${usuarioId}::uuid, ${dados.data.organizacao}, ${dados.data.unidade})`,
  );
  return resultado.rows[0].cadastrar_organizacao;
}

/**
 * RN-92 e RN-93: cria um convite. Devolve o token, que deve ser mostrado uma única vez,
 * porque o banco guarda só o hash.
 */
export async function convidar(
  db: Banco,
  pedido: { usuarioId: string; unidadeId: string; email: string; papel: Papel; agora?: Date },
): Promise<{ token: string; expiraEm: Date }> {
  const papelDeQuemConvida = await exigirMembro(db, pedido.usuarioId, pedido.unidadeId);

  const dados = entradaConvite.safeParse({ email: pedido.email, papel: pedido.papel });
  if (!dados.success) {
    throw new ErroAcesso("dados_invalidos");
  }
  if (!podeConvidar(papelDeQuemConvida, dados.data.papel)) {
    throw new ErroAcesso("sem_permissao");
  }

  const { token, hash } = gerarTokenConvite();
  const expiraEm = expiracaoDoConvite(pedido.agora ?? new Date());

  await comUnidade(db, pedido.unidadeId, (tx) =>
    tx.insert(convites).values({
      unidadeId: pedido.unidadeId,
      email: dados.data.email,
      papel: dados.data.papel,
      tokenHash: hash,
      expiraEm,
      criadoPor: pedido.usuarioId,
    }),
  );

  return { token, expiraEm };
}

/** RN-93: aceita um convite. Recusa, expiração e token inexistente devolvem o mesmo erro. */
export async function aceitarConvite(
  db: Banco,
  token: string,
  usuarioId: string,
): Promise<{ unidadeId: string; papel: Papel }> {
  try {
    const resultado = await db.execute<{ r_unidade: string; r_papel: Papel }>(
      sql`select * from aceitar_convite(${hashDoToken(token)}, ${usuarioId}::uuid)`,
    );
    const linha = resultado.rows[0];
    return { unidadeId: linha.r_unidade, papel: linha.r_papel };
  } catch (erro) {
    const texto = textoDoErro(erro);
    if (texto.includes("ja_membro")) {
      throw new ErroAcesso("ja_membro");
    }
    if (texto.includes("convite_invalido")) {
      throw new ErroAcesso("convite_invalido");
    }
    throw erro;
  }
}
