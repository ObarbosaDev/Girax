import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Códigos e tokens temporários de verificação. Gerida pela biblioteca de autenticação. */
export const verificacoes = pgTable(
  "verificacoes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    identificador: text("identificador").notNull(),
    valor: text("valor").notNull(),
    expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index("verificacoes_identificador_idx").on(tabela.identificador)],
);
