import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { papel } from "./membros";
import { unidades } from "./unidades";
import { usuarios } from "./usuarios";

/**
 * Convite para entrar numa unidade com um papel definido (RN-92 e RN-93).
 * Guarda só o hash do token: quem lê o banco não consegue usar um convite.
 */
export const convites = pgTable(
  "convites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    unidadeId: uuid("unidade_id")
      .notNull()
      .references(() => unidades.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    papel: papel("papel").notNull(),
    /** SHA-256 do token, em hexadecimal. O token em si nunca é gravado. */
    tokenHash: text("token_hash").notNull().unique(),
    expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
    aceitoEm: timestamp("aceito_em", { withTimezone: true }),
    criadoPor: uuid("criado_por")
      .notNull()
      .references(() => usuarios.id, { onDelete: "restrict" }),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index("convites_unidade_idx").on(tabela.unidadeId)],
);
