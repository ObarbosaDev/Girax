/**
 * Decupagem da narração. Gerado por scripts/build-narration-cues.mjs.
 * Para mexer no sincronismo, ajuste WINDOWS naquele script e rode de novo,
 * ou edite os números aqui direto.
 */
export type NarrationCue = {
  act: string;
  part: number;
  /** Segundo inicial dentro de public/audio/narration.wav. */
  voFrom: number;
  /** Segundo final dentro de public/audio/narration.wav. */
  voTo: number;
  /** Frame global em que o bloco entra. */
  from: number;
  /** Duração do bloco em frames. */
  durationInFrames: number;
};

export const NARRATION_FILE = "audio/narration.wav";

/** Duração total da locução tratada, em segundos. */
export const NARRATION_DURATION = 345.160;

export const NARRATION_CUES: NarrationCue[] = [
  {
    act: "ATO 0 · abertura",
    part: 0,
    /** 0:00.0 a 0:16.3 da locução */
    voFrom: 0.000,
    voTo: 16.290,
    /** entra em 0:10 e sai em 0:27 */
    from: 322,
    durationInFrames: 489,
  },
  {
    act: "ATO I · o dinheiro que escapa",
    part: 0,
    /** 0:16.3 a 1:13.3 da locução */
    voFrom: 16.290,
    voTo: 73.295,
    /** entra em 0:37 e sai em 1:34 */
    from: 1135,
    durationInFrames: 1710,
  },
  {
    act: "ATO II · a camada que falta",
    part: 0,
    /** 1:13.3 a 1:57.5 da locução */
    voFrom: 73.295,
    voTo: 117.462,
    /** entra em 1:53 e sai em 2:37 */
    from: 3392,
    durationInFrames: 1325,
  },
  {
    act: "ATO III · do carro ao dinheiro",
    part: 1,
    /** 1:57.5 a 2:05.9 da locução */
    voFrom: 117.462,
    voTo: 125.918,
    /** entra em 2:55 e sai em 3:03 */
    from: 5250,
    durationInFrames: 254,
  },
  {
    act: "ATO III · do carro ao dinheiro",
    part: 2,
    /** 2:05.9 a 3:23.9 da locução */
    voFrom: 125.918,
    voTo: 203.901,
    /** entra em 3:04 e sai em 4:22 */
    from: 5534,
    durationInFrames: 2339,
  },
  {
    act: "ATO IV · o veículo ganha identidade",
    part: 0,
    /** 3:23.9 a 3:58.9 da locução */
    voFrom: 203.901,
    voTo: 238.896,
    /** entra em 4:43 e sai em 5:18 */
    from: 8501,
    durationInFrames: 1050,
  },
  {
    act: "ATO V · como isso vira empresa",
    part: 0,
    /** 3:58.9 a 4:50.6 da locução */
    voFrom: 238.896,
    voTo: 290.590,
    /** entra em 5:31 e sai em 6:23 */
    from: 9950,
    durationInFrames: 1551,
  },
  {
    act: "ATO VI · por que pode morrer",
    part: 0,
    /** 4:50.6 a 5:34.2 da locução */
    voFrom: 290.590,
    voTo: 334.170,
    /** entra em 6:37 e sai em 7:21 */
    from: 11928,
    durationInFrames: 1307,
  },
  {
    act: "ATO 7 · fechamento",
    part: 0,
    /** 5:34.2 a 5:45.2 da locução */
    voFrom: 334.170,
    voTo: 345.160,
    /** entra em 7:30 e sai em 7:41 */
    from: 13512,
    durationInFrames: 330,
  },
];
