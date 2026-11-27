import { char, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { organizacoes } from "./organizacoes";

/**
 * Unidade operacional: uma oficina, uma loja de um grupo ou uma concessionária.
 * É a fronteira de isolamento dos dados (ADR 0002) e a unidade de cobrança.
 */
export const unidades = pgTable("unidades", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizacaoId: uuid("organizacao_id")
    .notNull()
    .references(() => organizacoes.id, { onDelete: "restrict" }),
  nome: text("nome").notNull(),
  /** Moeda da unidade, em código ISO 4217. Valores são sempre centavos (ADR 0003). */
  moeda: char("moeda", { length: 3 }).notNull().default("BRL"),
  idioma: text("idioma").notNull().default("pt-BR"),
  fusoHorario: text("fuso_horario").notNull().default("America/Sao_Paulo"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});
