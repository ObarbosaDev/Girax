import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Um grupo ou dono de uma ou mais unidades (ADR 0002). */
export const organizacoes = pgTable("organizacoes", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});
