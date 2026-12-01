import { normalizar } from "@/modules/diagnostico/texto";

/** Posição no espaço do veículo: x é o comprimento (frente positiva), y a altura, z a largura. Em metros. */
export type Posicao = readonly [x: number, y: number, z: number];

export type ZonaId =
  | "motor"
  | "freio_diant"
  | "freio_tras"
  | "suspensao_diant"
  | "suspensao_tras"
  | "rodas"
  | "cambio"
  | "escapamento"
  | "bateria"
  | "ar_condicionado"
  | "direcao";

/**
 * Nome de cada região. As posições no desenho vivem em `carrocerias.ts`, porque mudam com o veículo: o freio dianteiro
 * de uma moto não está onde o de um caminhão está.
 */
export const ZONAS: Record<ZonaId, { rotulo: string }> = {
  motor: { rotulo: "Motor" },
  freio_diant: { rotulo: "Freios dianteiros" },
  freio_tras: { rotulo: "Freios traseiros" },
  suspensao_diant: { rotulo: "Suspensão dianteira" },
  suspensao_tras: { rotulo: "Suspensão traseira" },
  rodas: { rotulo: "Rodas e pneus" },
  cambio: { rotulo: "Câmbio e embreagem" },
  escapamento: { rotulo: "Escapamento" },
  bateria: { rotulo: "Bateria" },
  ar_condicionado: { rotulo: "Ar-condicionado" },
  direcao: { rotulo: "Direção" },
};

const tem = (texto: string, regra: RegExp) => regra.test(texto);

/** Serviço de duas pontas (freio, suspensão): "dianteiro" marca a frente, "traseiro" a traseira, nada marca as duas. */
function pontas(texto: string, diant: ZonaId, tras: ZonaId): ZonaId[] {
  const frente = tem(texto, /\b(diant\w*|frente|frontal|frontais)\b/);
  const atras = tem(texto, /\b(tras\w*)\b/);
  if (frente && !atras) return [diant];
  if (atras && !frente) return [tras];
  return [diant, tras];
}

/**
 * Descobre, pelo texto do serviço, em que regiões do carro ele mexe. Soma todas as que casam, sem repetir, na ordem
 * de ZONAS. Com `presentes`, descarta o que o veículo não tem (moto não tem ar-condicionado). Sem correspondência, devolve vazio: nesse caso a tela mostra o carro sem marcador, nunca um chute.
 */
export function zonasDoServico(servico: string | undefined, presentes?: readonly ZonaId[]): ZonaId[] {
  const texto = normalizar(servico ?? "");
  if (!texto) return [];
  const achadas = new Set<ZonaId>();

  if (tem(texto, /\b(freio|freios|pastilha|pastilhas|disco|discos)\b/)) pontas(texto, "freio_diant", "freio_tras").forEach((z) => achadas.add(z));
  if (tem(texto, /\b(suspensao|amortecedor|amortecedores|mola|molas|bandeja|pivo|batente)\b/)) {
    pontas(texto, "suspensao_diant", "suspensao_tras").forEach((z) => achadas.add(z));
  }
  if (tem(texto, /\b(pneu|pneus|roda|rodas|alinhamento|balanceamento|geometria)\b/)) achadas.add("rodas");
  if (tem(texto, /\b(oleo|filtro|filtros|vela|velas|ignicao|bobina|correia|correias|tensor|motor|pistao|junta|cabecote|retifica|injecao|injetor|bico|bicos|combustivel)\b/)) achadas.add("motor");
  if (tem(texto, /\b(embreagem|cambio|transmissao)\b/)) achadas.add("cambio");
  if (tem(texto, /\b(bateria|baterias)\b/)) achadas.add("bateria");
  if (tem(texto, /\b(escapamento|catalisador|silencioso)\b/)) achadas.add("escapamento");
  if (tem(texto, /\b(ar condicionado|arcondicionado|climatizacao|compressor)\b/)) achadas.add("ar_condicionado");
  if (tem(texto, /\b(direcao|caixa de direcao|terminal|barra)\b/)) achadas.add("direcao");
  if (tem(texto, /\b(revisao completa|revisao geral)\b/)) {
    (["motor", "freio_diant", "freio_tras", "suspensao_diant", "suspensao_tras"] as const).forEach((z) => achadas.add(z));
  }

  return (Object.keys(ZONAS) as ZonaId[]).filter((z) => achadas.has(z) && (!presentes || presentes.includes(z)));
}
