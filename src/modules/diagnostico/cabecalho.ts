import { normalizar } from "./texto";

/** Campos que o diagnóstico lê do arquivo (RN-84). */
export const CAMPOS_OBRIGATORIOS = ["data", "placa", "valor", "status"] as const;
export const CAMPOS_OPCIONAIS = ["cliente", "telefone", "servico", "km"] as const;

export type CampoObrigatorio = (typeof CAMPOS_OBRIGATORIOS)[number];
export type Campo = CampoObrigatorio | (typeof CAMPOS_OPCIONAIS)[number];

/** Nomes aceitos para cada campo, já normalizados (sem acento, em minúsculas). */
const SINONIMOS: Record<Campo, readonly string[]> = {
  data: ["data", "data do orcamento", "data orcamento", "emissao", "data de emissao", "data da os", "data do servico", "dt"],
  placa: ["placa", "placa do veiculo", "veiculo"],
  valor: ["valor", "valor total", "total", "preco", "valor do orcamento", "vlr", "valor r"],
  status: ["status", "situacao", "aprovacao", "resultado"],
  cliente: ["cliente", "nome", "nome do cliente", "proprietario"],
  telefone: ["telefone", "celular", "whatsapp", "contato", "fone"],
  servico: ["servico", "servicos", "descricao", "item"],
  km: ["km", "quilometragem", "odometro"],
};

export interface MapaDeColunas {
  /** Posição de cada campo reconhecido no arquivo. */
  indices: Partial<Record<Campo, number>>;
  /** Campos obrigatórios que não foram encontrados. */
  faltando: CampoObrigatorio[];
}

/**
 * Reconhece as colunas do arquivo pelo cabeçalho (RN-84).
 * Cada coluna é usada para no máximo um campo, e o primeiro que casar vence.
 */
export function mapearCabecalho(colunas: readonly string[]): MapaDeColunas {
  const normalizadas = colunas.map(normalizar);
  const indices: Partial<Record<Campo, number>> = {};
  const usadas = new Set<number>();

  for (const campo of [...CAMPOS_OBRIGATORIOS, ...CAMPOS_OPCIONAIS] as Campo[]) {
    const posicao = normalizadas.findIndex(
      (nome, i) => !usadas.has(i) && SINONIMOS[campo].includes(nome),
    );
    if (posicao >= 0) {
      indices[campo] = posicao;
      usadas.add(posicao);
    }
  }

  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => indices[campo] === undefined);
  return { indices, faltando };
}
