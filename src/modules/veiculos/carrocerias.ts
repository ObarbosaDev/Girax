import type { Posicao, ZonaId } from "./zonas";

export type Carroceria = "hatch" | "sedan" | "cupe" | "pickup" | "camionete" | "moto_carenada" | "moto_naked" | "moto_trail" | "caminhao" | "onibus";

export const CARROCERIAS: readonly Carroceria[] = ["hatch", "sedan", "cupe", "pickup", "camionete", "moto_carenada", "moto_naked", "moto_trail", "caminhao", "onibus"];

export const ROTULO_DA_CARROCERIA: Record<Carroceria, string> = {
  hatch: "Hatch",
  sedan: "Sedan",
  cupe: "Cupê",
  pickup: "Pickup",
  camionete: "Camionete",
  moto_carenada: "Moto carenada",
  moto_naked: "Moto naked",
  moto_trail: "Moto big trail",
  caminhao: "Caminhão",
  onibus: "Ônibus",
};

type Ponto2 = readonly [x: number, y: number];

/** Uma peça sólida do desenho: o contorno visto de lado (x, y), grosso na largura indicada e centrado no eixo. */
export interface Forma {
  pontos: readonly Ponto2[];
  largura: number;
}

export interface ModeloDoVeiculo {
  tipo: "carro" | "moto" | "caminhao";
  /** Comprimento total, para enquadrar a câmera e a grade do chão. */
  comprimento: number;
  rodas: readonly { x: number; r: number }[];
  /** Largura da banda de rodagem: a distância do centro à face do pneu. */
  semiLargura: number;
  formas: readonly Forma[];
  /** Linhas soltas, como garfo, balança e quadro das motos. Cada uma é uma lista de pontos (x, y, z). */
  linhas: readonly (readonly Posicao[])[];
  zonas: Partial<Record<ZonaId, Posicao>>;
  /** Vidros vistos de lado, desenhados nas duas faces. */
  vidros?: readonly (readonly Ponto2[])[];
  /** Posições x das frestas das portas, de baixo até a base do vidro. */
  portas?: readonly number[];
}

/** Zonas de um carro de passeio, montadas a partir dos eixos e do porte, para nunca ficarem fora do desenho. */
function zonasDeCarro(c: { frente: number; tras: number; r: number; semi: number; capo: number; teto: number; comp: number }): Partial<Record<ZonaId, Posicao>> {
  return {
    freio_diant: [c.frente, c.r, c.semi],
    freio_tras: [c.tras, c.r, c.semi],
    suspensao_diant: [c.frente, c.r * 2, c.semi - 0.12],
    suspensao_tras: [c.tras, c.r * 2, c.semi - 0.12],
    rodas: [(c.frente + c.tras) / 2, c.r * 0.35, c.semi + 0.02],
    motor: [c.frente + 0.15, c.capo - 0.1, 0],
    cambio: [(c.frente + c.tras) / 2 + 0.55, c.r * 1.3, 0],
    escapamento: [-c.comp / 2 + 0.1, c.r * 0.9, c.semi - 0.3],
    bateria: [c.comp / 2 - 0.25, c.capo, c.semi * 0.55],
    ar_condicionado: [c.frente - 0.7, c.capo + 0.2, c.semi * 0.35],
    direcao: [c.frente - 0.75, c.teto * 0.68, -c.semi * 0.35],
  };
}

const HATCH_PERFIL: readonly Ponto2[] = [[-1.95, 0.3], [-1.95, 0.74], [-1.7, 1.32], [-1.3, 1.5], [0.1, 1.5], [0.85, 1.02], [1.95, 0.84], [1.95, 0.3]];
const SEDAN_PERFIL: readonly Ponto2[] = [[-2.3, 0.3], [-2.3, 0.9], [-1.7, 0.96], [-1.0, 1.42], [0.25, 1.42], [0.9, 1.0], [2.3, 0.86], [2.3, 0.3]];
const CUPE_PERFIL: readonly Ponto2[] = [[-2.2, 0.28], [-2.2, 0.84], [-1.6, 0.96], [-0.7, 1.3], [0.2, 1.32], [0.95, 0.95], [2.2, 0.78], [2.2, 0.28]];
/** Pickup pequena de duas portas, do tipo da Saveiro: cabine curta e caçamba baixa logo atrás. */
const PICKUP_PERFIL: readonly Ponto2[] = [[-2.25, 0.4], [-2.25, 1.02], [-0.75, 1.02], [-0.7, 1.46], [0.35, 1.48], [0.9, 1.0], [2.25, 0.88], [2.25, 0.4]];
const CAMIONETE_PERFIL: readonly Ponto2[] = [[-2.65, 0.45], [-2.65, 1.12], [-0.55, 1.12], [-0.5, 1.78], [0.55, 1.8], [1.05, 1.25], [2.65, 1.15], [2.65, 0.45]];

export const MODELOS: Record<Carroceria, ModeloDoVeiculo> = {
  hatch: {
    tipo: "carro",
    comprimento: 3.9,
    semiLargura: 0.86,
    rodas: [{ x: 1.25, r: 0.33 }, { x: -1.2, r: 0.33 }],
    formas: [{ pontos: HATCH_PERFIL, largura: 1.6 }],
    linhas: [],
    vidros: [[[-1.6, 1.0], [-1.32, 1.4], [0.05, 1.42], [0.62, 1.0]]],
    portas: [-0.45],
    zonas: zonasDeCarro({ frente: 1.25, tras: -1.2, r: 0.33, semi: 0.86, capo: 0.86, teto: 1.5, comp: 3.9 }),
  },
  sedan: {
    tipo: "carro",
    comprimento: 4.6,
    semiLargura: 0.9,
    rodas: [{ x: 1.45, r: 0.34 }, { x: -1.4, r: 0.34 }],
    formas: [{ pontos: SEDAN_PERFIL, largura: 1.7 }],
    linhas: [],
    vidros: [[[-1.55, 1.02], [-1.0, 1.36], [0.22, 1.36], [0.8, 1.02]]],
    portas: [-0.6],
    zonas: zonasDeCarro({ frente: 1.45, tras: -1.4, r: 0.34, semi: 0.9, capo: 0.88, teto: 1.42, comp: 4.6 }),
  },
  cupe: {
    tipo: "carro",
    comprimento: 4.4,
    semiLargura: 0.92,
    rodas: [{ x: 1.4, r: 0.35 }, { x: -1.35, r: 0.35 }],
    formas: [{ pontos: CUPE_PERFIL, largura: 1.74 }],
    linhas: [],
    vidros: [[[-1.35, 1.0], [-0.7, 1.24], [0.18, 1.26], [0.8, 0.98]]],
    portas: [-0.2],
    zonas: zonasDeCarro({ frente: 1.4, tras: -1.35, r: 0.35, semi: 0.92, capo: 0.8, teto: 1.32, comp: 4.4 }),
  },
  pickup: {
    tipo: "carro",
    comprimento: 4.5,
    semiLargura: 0.88,
    rodas: [{ x: 1.4, r: 0.34 }, { x: -1.3, r: 0.34 }],
    formas: [{ pontos: PICKUP_PERFIL, largura: 1.62 }],
    linhas: [],
    vidros: [[[-0.62, 1.05], [-0.6, 1.4], [0.3, 1.42], [0.78, 1.05]]],
    portas: [0.05],
    zonas: zonasDeCarro({ frente: 1.4, tras: -1.3, r: 0.34, semi: 0.88, capo: 0.92, teto: 1.48, comp: 4.5 }),
  },
  camionete: {
    tipo: "carro",
    comprimento: 5.3,
    semiLargura: 0.98,
    rodas: [{ x: 1.7, r: 0.4 }, { x: -1.6, r: 0.4 }],
    formas: [{ pontos: CAMIONETE_PERFIL, largura: 1.9 }],
    linhas: [],
    vidros: [[[-0.45, 1.22], [-0.43, 1.7], [0.5, 1.72], [0.95, 1.22]]],
    portas: [0.1],
    zonas: zonasDeCarro({ frente: 1.7, tras: -1.6, r: 0.4, semi: 0.98, capo: 1.17, teto: 1.8, comp: 5.3 }),
  },
  moto_carenada: {
    tipo: "moto",
    comprimento: 2.1,
    semiLargura: 0.12,
    rodas: [{ x: 0.72, r: 0.31 }, { x: -0.72, r: 0.31 }],
    formas: [
      { pontos: [[1.0, 0.55], [0.78, 1.05], [0.45, 1.15], [0.1, 0.95], [-0.2, 0.6], [0.2, 0.3], [0.8, 0.35]], largura: 0.46 },
      { pontos: [[0.35, 1.0], [-0.1, 1.02], [-0.5, 0.96], [-0.95, 0.98], [-0.95, 0.8], [-0.4, 0.62], [0.1, 0.72]], largura: 0.3 },
    ],
    linhas: [
      [[0.72, 0.31, 0], [0.55, 0.95, 0]],
      [[-0.72, 0.31, 0], [-0.1, 0.5, 0]],
      [[-0.3, 0.9, 0], [-0.2, 0.5, 0]],
      [[0.5, 1.08, -0.36], [0.5, 1.08, 0.36]],
      [[0.3, 0.28, 0.2], [-0.4, 0.25, 0.2], [-0.95, 0.42, 0.2]],
    ],
    zonas: {
      freio_diant: [0.72, 0.31, 0.16], freio_tras: [-0.72, 0.31, 0.16],
      suspensao_diant: [0.64, 0.62, 0.14], suspensao_tras: [-0.25, 0.7, 0.14],
      rodas: [0.72, 0.06, 0.16], motor: [0.2, 0.5, 0.2], cambio: [-0.15, 0.4, 0.2],
      escapamento: [-0.7, 0.3, 0.22], bateria: [-0.35, 0.78, 0.1], direcao: [0.5, 1.08, 0.3],
    },
  },
  moto_naked: {
    tipo: "moto",
    comprimento: 2.0,
    semiLargura: 0.12,
    rodas: [{ x: 0.68, r: 0.32 }, { x: -0.7, r: 0.32 }],
    formas: [
      { pontos: [[0.38, 0.88], [0.3, 1.02], [-0.1, 1.04], [-0.22, 0.9], [0.1, 0.82]], largura: 0.3 },
      { pontos: [[-0.15, 0.9], [-0.9, 0.97], [-0.95, 0.82], [-0.2, 0.74]], largura: 0.28 },
      { pontos: [[0.35, 0.3], [0.35, 0.72], [-0.12, 0.72], [-0.12, 0.3]], largura: 0.36 },
      { pontos: [[0.78, 0.78], [0.84, 0.94], [0.7, 0.97], [0.68, 0.8]], largura: 0.22 },
    ],
    linhas: [
      [[0.68, 0.32, 0], [0.5, 0.98, 0]],
      [[-0.7, 0.32, 0], [-0.1, 0.5, 0]],
      [[-0.3, 0.92, 0], [-0.2, 0.5, 0]],
      [[0.46, 1.06, -0.4], [0.46, 1.06, 0.4]],
      [[0.3, 0.28, 0.2], [-0.4, 0.25, 0.2], [-0.95, 0.42, 0.2]],
      [[0.42, 0.9, 0.1], [0.3, 0.45, 0.1], [-0.1, 0.55, 0.1], [-0.2, 0.85, 0.1]],
    ],
    zonas: {
      freio_diant: [0.68, 0.32, 0.16], freio_tras: [-0.7, 0.32, 0.16],
      suspensao_diant: [0.6, 0.65, 0.14], suspensao_tras: [-0.25, 0.7, 0.14],
      rodas: [0.68, 0.06, 0.16], motor: [0.12, 0.5, 0.22], cambio: [-0.05, 0.38, 0.22],
      escapamento: [-0.7, 0.3, 0.22], bateria: [-0.4, 0.82, 0.1], direcao: [0.46, 1.06, 0.34],
    },
  },
  moto_trail: {
    tipo: "moto",
    comprimento: 2.3,
    semiLargura: 0.13,
    rodas: [{ x: 0.78, r: 0.4 }, { x: -0.8, r: 0.38 }],
    formas: [
      { pontos: [[0.4, 1.15], [0.3, 1.3], [-0.2, 1.3], [-0.3, 1.15], [0.0, 1.05]], largura: 0.34 },
      { pontos: [[-0.25, 1.12], [-1.0, 1.2], [-1.05, 1.0], [-0.3, 0.95]], largura: 0.32 },
      { pontos: [[0.95, 0.95], [1.02, 1.1], [0.6, 1.1], [0.75, 0.95]], largura: 0.26 },
      { pontos: [[0.55, 1.45], [0.45, 1.72], [0.35, 1.72], [0.4, 1.3]], largura: 0.3 },
      { pontos: [[0.35, 0.45], [0.35, 0.95], [-0.2, 0.95], [-0.2, 0.45]], largura: 0.38 },
    ],
    linhas: [
      [[0.78, 0.4, 0], [0.55, 1.35, 0]],
      [[-0.8, 0.38, 0], [-0.15, 0.62, 0]],
      [[-0.35, 1.05, 0], [-0.25, 0.6, 0]],
      [[0.5, 1.5, -0.42], [0.5, 1.5, 0.42]],
      [[0.3, 0.4, 0.22], [-0.5, 0.35, 0.22], [-1.1, 0.7, 0.22]],
    ],
    zonas: {
      freio_diant: [0.78, 0.4, 0.17], freio_tras: [-0.8, 0.38, 0.17],
      suspensao_diant: [0.66, 0.9, 0.15], suspensao_tras: [-0.3, 0.82, 0.15],
      rodas: [0.78, 0.07, 0.17], motor: [0.08, 0.7, 0.24], cambio: [-0.1, 0.52, 0.24],
      escapamento: [-0.85, 0.5, 0.24], bateria: [-0.5, 1.0, 0.1], direcao: [0.5, 1.5, 0.35],
    },
  },
  onibus: {
    tipo: "caminhao",
    comprimento: 11.0,
    semiLargura: 1.25,
    rodas: [{ x: 3.7, r: 0.5 }, { x: -3.2, r: 0.5 }, { x: -4.3, r: 0.5 }],
    formas: [{ pontos: [[-5.5, 0.7], [-5.5, 3.1], [5.2, 3.1], [5.5, 2.5], [5.5, 0.7]], largura: 2.4 }],
    linhas: [],
    vidros: [[[-4.9, 1.5], [-4.9, 2.7], [-3.8, 2.7], [-3.8, 1.5]],[[-3.6, 1.5], [-3.6, 2.7], [-2.5, 2.7], [-2.5, 1.5]],[[-2.3, 1.5], [-2.3, 2.7], [-1.2, 2.7], [-1.2, 1.5]],[[-1.0, 1.5], [-1.0, 2.7], [0.1, 2.7], [0.1, 1.5]],[[0.3, 1.5], [0.3, 2.7], [1.4, 2.7], [1.4, 1.5]],[[1.6, 1.5], [1.6, 2.7], [2.7, 2.7], [2.7, 1.5]],[[2.9, 1.5], [2.9, 2.7], [4.0, 2.7], [4.0, 1.5]],[[4.2, 1.5], [4.2, 2.7], [5.3, 2.7], [5.3, 1.5]]],
    portas: [4.5],
    zonas: {
      freio_diant: [3.7, 0.5, 1.25], freio_tras: [-3.7, 0.5, 1.25],
      suspensao_diant: [3.7, 1.0, 1.1], suspensao_tras: [-3.7, 1.0, 1.1],
      rodas: [0.2, 0.2, 1.27], motor: [-4.9, 1.1, 0], cambio: [-4.0, 0.9, 0],
      escapamento: [-5.4, 0.8, 1.1], bateria: [1.6, 0.75, 1.15], ar_condicionado: [0.5, 3.15, 0], direcao: [4.9, 1.9, -0.4],
    },
  },
  caminhao: {
    tipo: "caminhao",
    comprimento: 7.0,
    semiLargura: 1.2,
    rodas: [{ x: 2.2, r: 0.5 }, { x: -2.0, r: 0.5 }, { x: -3.0, r: 0.5 }],
    formas: [
      { pontos: [[-3.6, 0.8], [-3.6, 3.0], [0.4, 3.0], [0.4, 0.8]], largura: 2.3 },
      { pontos: [[0.6, 0.8], [0.6, 2.5], [2.3, 2.5], [2.9, 1.7], [3.3, 1.6], [3.3, 0.8]], largura: 2.3 },
    ],
    linhas: [],
    vidros: [[[1.0, 1.7], [1.0, 2.4], [2.25, 2.4], [2.75, 1.7]]],
    portas: [1.0],
    zonas: {
      freio_diant: [2.2, 0.5, 1.2], freio_tras: [-2.5, 0.5, 1.2],
      suspensao_diant: [2.2, 1.0, 1.05], suspensao_tras: [-2.5, 1.0, 1.05],
      rodas: [-0.2, 0.2, 1.22], motor: [2.7, 1.0, 0], cambio: [1.2, 0.8, 0],
      escapamento: [0.3, 1.5, 1.2], bateria: [1.6, 0.8, 1.1], ar_condicionado: [2.2, 2.2, 0], direcao: [2.4, 1.7, -0.4],
    },
  },
};

/** Zonas que o veículo tem, para a marcação nunca apontar uma peça que não existe nele. */
export function zonasPresentes(carroceria: Carroceria): ZonaId[] {
  return Object.keys(MODELOS[carroceria].zonas) as ZonaId[];
}
