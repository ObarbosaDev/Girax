import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Pessoa que usa o sistema. Uma pessoa pode atuar em várias unidades. */
export const usuarios = pgTable("usuarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});
