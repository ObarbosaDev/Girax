import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { usuarios } from "./usuarios";

/** Sessões de login. Gerida pela biblioteca de autenticação (ADR 0004). */
export const sessoes = pgTable(
  "sessoes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
    enderecoIp: text("endereco_ip"),
    agenteUsuario: text("agente_usuario"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index("sessoes_usuario_idx").on(tabela.usuarioId)],
);
