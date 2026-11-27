import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Pessoa que usa o sistema. Uma pessoa pode atuar em várias unidades.
 * É também a tabela de usuários da biblioteca de autenticação (ADR 0004).
 */
export const usuarios = pgTable("usuarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  emailVerificado: boolean("email_verificado").notNull().default(false),
  imagem: text("imagem"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
});
