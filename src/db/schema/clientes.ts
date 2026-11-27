import { boolean, index, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { unidades } from "./unidades";

/** Cliente final: o dono do veículo atendido pela unidade. */
export const clientes = pgTable(
  "clientes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    unidadeId: uuid("unidade_id")
      .notNull()
      .references(() => unidades.id, { onDelete: "restrict" }),
    nome: text("nome").notNull(),
    telefone: text("telefone"),
    email: text("email"),
    /** RN-42 e RN-71: falso quando o cliente pediu para não ser contatado. */
    aceitaContato: boolean("aceita_contato").notNull().default(true),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [
    index("clientes_unidade_idx").on(tabela.unidadeId),
    // Permite que outras tabelas referenciem (id, unidade_id) e o banco garanta
    // que a referência nunca cruze unidades.
    unique("clientes_id_unidade_unico").on(tabela.id, tabela.unidadeId),
  ],
);
