import { pgEnum, pgTable, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { unidades } from "./unidades";
import { usuarios } from "./usuarios";

/** Papéis de acesso. As permissões de cada um estão em docs/REGRAS.md, seção 8. */
export const papel = pgEnum("papel", ["dono", "gerente", "consultor", "mecanico"]);

/** Vínculo de um usuário com uma unidade, e o papel dele ali. */
export const membros = pgTable(
  "membros",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    unidadeId: uuid("unidade_id")
      .notNull()
      .references(() => unidades.id, { onDelete: "cascade" }),
    papel: papel("papel").notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [unique("membros_usuario_unidade_unico").on(tabela.usuarioId, tabela.unidadeId)],
);
