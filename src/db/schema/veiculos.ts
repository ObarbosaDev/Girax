import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { clientes } from "./clientes";
import { unidades } from "./unidades";

/**
 * Veículo atendido pela unidade.
 * A placa é guardada normalizada: 7 caracteres, maiúsculas, sem hífen (RN-60).
 */
export const veiculos = pgTable(
  "veiculos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    unidadeId: uuid("unidade_id")
      .notNull()
      .references(() => unidades.id, { onDelete: "restrict" }),
    clienteId: uuid("cliente_id"),
    placa: text("placa").notNull(),
    marca: text("marca"),
    modelo: text("modelo"),
    ano: integer("ano"),
    /** Quilometragem mais recente conhecida. Não pode diminuir sem confirmação (RN-62). */
    kmAtual: bigint("km_atual", { mode: "number" }),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [
    // O cliente precisa ser da mesma unidade do veículo. Cliente não é apagado (RN-73).
    foreignKey({
      name: "veiculos_cliente_mesma_unidade_fk",
      columns: [tabela.clienteId, tabela.unidadeId],
      foreignColumns: [clientes.id, clientes.unidadeId],
    }).onDelete("restrict"),
    unique("veiculos_unidade_placa_unico").on(tabela.unidadeId, tabela.placa),
    check("veiculos_placa_formato", sql`${tabela.placa} ~ '^[A-Z0-9]{7}$'`),
    check("veiculos_km_nao_negativo", sql`${tabela.kmAtual} is null or ${tabela.kmAtual} >= 0`),
    index("veiculos_unidade_idx").on(tabela.unidadeId),
    index("veiculos_cliente_idx").on(tabela.clienteId),
  ],
);
