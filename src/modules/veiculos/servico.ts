import { count, desc, eq, ilike, isNotNull, or, type SQL } from "drizzle-orm";
import { comUnidade, type Banco } from "@/db";
import { clientes, veiculos } from "@/db/schema";
import type { Carroceria } from "./carrocerias";
import type { DadosDoVeiculo } from "./validacao";

export type CodigoErroVeiculo = "placa_duplicada";

/** Erro esperado ao registrar um veículo. A tela decide a mensagem. */
export class ErroVeiculo extends Error {
  constructor(readonly codigo: CodigoErroVeiculo) {
    super(codigo);
    this.name = "ErroVeiculo";
  }
}

export interface VeiculoDaLista {
  id: string;
  placa: string;
  marca: string | null;
  modelo: string | null;
  ano: number | null;
  kmAtual: number | null;
  carroceria: Carroceria | null;
  clienteNome: string | null;
  clienteTelefone: string | null;
  criadoEm: Date;
}

/** O PostgreSQL devolve o código 23505 quando uma restrição de unicidade é violada. */
function violouPlacaUnica(erro: unknown): boolean {
  const causa = (erro as { cause?: { code?: string; constraint?: string } })?.cause;
  return causa?.code === "23505" && causa.constraint === "veiculos_unidade_placa_unico";
}

/** Escapa os curingas do LIKE, para "%" e "_" digitados na busca valerem como texto. */
const escaparCuringas = (texto: string): string => texto.replace(/[\\%_]/g, "\\$&");

/**
 * Registra um veículo e, se informado, o cliente dele, tudo numa única transação (RN-94: sempre
 * dentro de uma unidade). Se a placa já existir na unidade, nada é gravado, nem o cliente.
 */
export async function registrarVeiculo(
  db: Banco,
  unidadeId: string,
  dados: DadosDoVeiculo,
): Promise<{ id: string; placa: string }> {
  try {
    return await comUnidade(db, unidadeId, async (tx) => {
      let clienteId: string | undefined;
      if (dados.clienteNome) {
        const [cliente] = await tx
          .insert(clientes)
          .values({ unidadeId, nome: dados.clienteNome, telefone: dados.clienteTelefone })
          .returning({ id: clientes.id });
        clienteId = cliente.id;
      }

      const [veiculo] = await tx
        .insert(veiculos)
        .values({
          unidadeId,
          clienteId,
          placa: dados.placa,
          marca: dados.marca,
          modelo: dados.modelo,
          ano: dados.ano,
          kmAtual: dados.km,
          carroceria: dados.carroceria,
        })
        .returning({ id: veiculos.id, placa: veiculos.placa });
      return veiculo;
    });
  } catch (erro) {
    if (violouPlacaUnica(erro)) {
      throw new ErroVeiculo("placa_duplicada");
    }
    throw erro;
  }
}

/**
 * Veículos da unidade, do mais recente ao mais antigo. A busca olha a placa (sem hífen, em qualquer
 * caixa) e o nome do cliente.
 */
export async function listarVeiculos(
  db: Banco,
  unidadeId: string,
  opcoes: { busca?: string; limite?: number } = {},
): Promise<VeiculoDaLista[]> {
  const termo = opcoes.busca?.trim() ?? "";
  const placaDaBusca = termo.toUpperCase().replace(/[^A-Z0-9]/g, "");

  const condicoes: SQL[] = [];
  if (placaDaBusca) condicoes.push(ilike(veiculos.placa, `%${escaparCuringas(placaDaBusca)}%`));
  if (termo) condicoes.push(ilike(clientes.nome, `%${escaparCuringas(termo)}%`));

  return comUnidade(db, unidadeId, (tx) =>
    tx
      .select({
        id: veiculos.id,
        placa: veiculos.placa,
        marca: veiculos.marca,
        modelo: veiculos.modelo,
        ano: veiculos.ano,
        kmAtual: veiculos.kmAtual,
        carroceria: veiculos.carroceria,
        clienteNome: clientes.nome,
        clienteTelefone: clientes.telefone,
        criadoEm: veiculos.criadoEm,
      })
      .from(veiculos)
      .leftJoin(clientes, eq(veiculos.clienteId, clientes.id))
      // Com busca, mas sem nenhum critério válido (só símbolos), nada casa: a lista fica vazia.
      .where(termo ? (condicoes.length > 0 ? or(...condicoes) : undefined) : undefined)
      .orderBy(desc(veiculos.criadoEm))
      .limit(opcoes.limite ?? 100),
  ) as Promise<VeiculoDaLista[]>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Um veículo da unidade pelo id, ou `null` se não existe ou é de outra unidade. Id que não é UUID nem chega ao banco. */
export async function buscarVeiculo(db: Banco, unidadeId: string, id: string): Promise<VeiculoDaLista | null> {
  if (!UUID.test(id)) return null;
  const linhas = (await comUnidade(db, unidadeId, (tx) =>
    tx
      .select({
        id: veiculos.id,
        placa: veiculos.placa,
        marca: veiculos.marca,
        modelo: veiculos.modelo,
        ano: veiculos.ano,
        kmAtual: veiculos.kmAtual,
        carroceria: veiculos.carroceria,
        clienteNome: clientes.nome,
        clienteTelefone: clientes.telefone,
        criadoEm: veiculos.criadoEm,
      })
      .from(veiculos)
      .leftJoin(clientes, eq(veiculos.clienteId, clientes.id))
      .where(eq(veiculos.id, id))
      .limit(1),
  )) as VeiculoDaLista[];
  return linhas[0] ?? null;
}

/** Quantidade de veículos, de clientes e de veículos que já têm cliente ligado, na unidade. */
export async function contarDaUnidade(
  db: Banco,
  unidadeId: string,
): Promise<{ veiculos: number; clientes: number; veiculosComCliente: number }> {
  return comUnidade(db, unidadeId, async (tx) => {
    const [v] = await tx.select({ total: count() }).from(veiculos);
    const [c] = await tx.select({ total: count() }).from(clientes);
    const [vc] = await tx.select({ total: count() }).from(veiculos).where(isNotNull(veiculos.clienteId));
    return { veiculos: v.total, clientes: c.total, veiculosComCliente: vc.total };
  });
}
