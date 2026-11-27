import { index, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { usuarios } from "./usuarios";

/**
 * Formas de entrar de um usuário. Hoje só e-mail e senha ("credential").
 * A coluna `senha` guarda o hash, nunca a senha. Gerida pela biblioteca de autenticação.
 */
export const contas = pgTable(
  "contas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    idConta: text("id_conta").notNull(),
    idProvedor: text("id_provedor").notNull(),
    tokenAcesso: text("token_acesso"),
    tokenRenovacao: text("token_renovacao"),
    tokenId: text("token_id"),
    tokenAcessoExpiraEm: timestamp("token_acesso_expira_em", { withTimezone: true }),
    tokenRenovacaoExpiraEm: timestamp("token_renovacao_expira_em", { withTimezone: true }),
    escopo: text("escopo"),
    senha: text("senha"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [
    unique("contas_provedor_conta_unico").on(tabela.idProvedor, tabela.idConta),
    index("contas_usuario_idx").on(tabela.usuarioId),
  ],
);
