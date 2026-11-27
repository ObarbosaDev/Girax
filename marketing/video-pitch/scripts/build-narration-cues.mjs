/**
 * Monta a decupagem da narração contra a imagem.
 *
 *   node scripts/build-narration-cues.mjs
 *
 * A narração é uma leitura contínua, mais curta que o vídeo. Em vez de
 * esticar a voz ou deixar o fim sobrando, eu divido a leitura em blocos,
 * um por ato, e distribuo a sobra nas respirações que o vídeo já tem:
 * a entrada de cada ato e a pausa antes do GiroWipe.
 *
 * Os cortes entre blocos sempre caem no meio de uma pausa real da locução,
 * detectada no arquivo já tratado, então nenhuma frase é partida.
 *
 * Saídas: src/audio/narrationCues.ts e NARRACAO.md
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FPS = 30;
const NARRATION = path.join(ROOT, "public", "audio", "narration.wav");

const findFfmpeg = () => {
  const base = path.join(ROOT, "node_modules", "@remotion");
  const dir = fs.readdirSync(base).find((d) => d.startsWith("compositor-"));
  const exe = path.join(
    base,
    dir,
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg"
  );
  return exe;
};
const FFMPEG = findFfmpeg();

/* ------------------------------------------------------- janelas */

/**
 * Onde a voz pode falar em cada ato, em frames globais.
 * Fora dessas janelas ficam: a construção do logo, as placas de ato,
 * os GiroWipe e o fechamento com o wordmark.
 */
const WINDOWS = [
  { act: "ATO 0 · abertura", from: 300, to: 876 },
  { act: "ATO I · o dinheiro que escapa", from: 1026, to: 3174 },
  { act: "ATO II · a camada que falta", from: 3306, to: 4974 },
  { act: "ATO III · do carro ao dinheiro", from: 5106, to: 8304 },
  { act: "ATO IV · o veículo ganha identidade", from: 8436, to: 9744 },
  { act: "ATO V · como isso vira empresa", from: 9876, to: 11724 },
  { act: "ATO VI · por que pode morrer", from: 11856, to: 13452 },
  { act: "ATO 7 · fechamento", from: 13476, to: 13950 },
];

/**
 * Respiros obrigatórios dentro de um ato: a direção de som pede
 * silêncio total 1 s antes do clímax da cena 3.2.
 */
const BREAKS = [{ atFrame: 5450, holdFrames: 30 }];

/** Parte da sobra que vai antes da voz entrar; o resto fica no fim. */
const HEAD_SHARE = 0.25;

/* ------------------------------------------------- pausas reais */

const detectSilences = (file) => {
  const r = spawnSync(
    FFMPEG,
    [
      "-hide_banner",
      "-i",
      file,
      "-af",
      "silencedetect=noise=-40dB:d=0.35",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  const out = r.stderr;
  const sil = [];
  let cur = null;
  for (const line of out.split("\n")) {
    let m = line.match(/silence_start:\s*(-?[0-9.]+)/);
    if (m) {
      cur = { s: Math.max(0, Number(m[1])) };
      continue;
    }
    m = line.match(/silence_end:\s*([0-9.]+)/);
    if (m && cur) {
      cur.e = Number(m[1]);
      sil.push(cur);
      cur = null;
    }
  }
  const dm = out.match(/Duration:\s*(\d+):(\d+):([0-9.]+)/);
  const duration = dm
    ? Number(dm[1]) * 3600 + Number(dm[2]) * 60 + Number(dm[3])
    : 0;
  if (cur) sil.push({ s: cur.s, e: duration });
  return { sil, duration };
};

const { sil, duration } = detectSilences(NARRATION);
if (!duration) {
  console.error("não consegui ler public/audio/narration.wav");
  process.exit(1);
}

/** Candidatos a corte: o centro de cada pausa interna. */
const cutPoints = sil
  .filter((s) => s.s > 1 && s.e < duration - 1)
  .map((s) => ({ t: (s.s + s.e) / 2, gap: s.e - s.s }));

const snap = (target) => {
  let best = null;
  let bestD = Infinity;
  for (const c of cutPoints) {
    const d = Math.abs(c.t - target);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return { t: best ? best.t : target, drift: best ? best.t - target : 0 };
};

/* ------------------------------------------------- distribuição */

const winFrames = WINDOWS.map((w) => w.to - w.from);
const totalWin = winFrames.reduce((a, b) => a + b, 0);
const breakFrames = BREAKS.reduce((a, b) => a + b.holdFrames, 0);
const fill = (duration * FPS) / (totalWin - breakFrames);

console.log(
  `narração ${duration.toFixed(2)} s · janela disponível ${(
    (totalWin - breakFrames) / FPS
  ).toFixed(1)} s · ocupação ${(fill * 100).toFixed(1)}%`
);
if (fill > 1) {
  console.error("a narração não cabe nas janelas; reveja WINDOWS");
  process.exit(1);
}

/** Alvo de duração de voz por ato, proporcional à janela. */
let voCursor = 0;
const cues = [];
WINDOWS.forEach((w, i) => {
  const windowFr = w.to - w.from;
  const myBreaks = BREAKS.filter((b) => b.atFrame > w.from && b.atFrame < w.to);
  const breakFr = myBreaks.reduce((a, b) => a + b.holdFrames, 0);
  const targetVoFr = (windowFr - breakFr) * fill;
  const isLast = i === WINDOWS.length - 1;

  const rawEnd = voCursor + targetVoFr / FPS;
  const end = isLast ? duration : snap(rawEnd).t;
  const slackFr = windowFr - breakFr - (end - voCursor) * FPS;
  const head = Math.round(slackFr * HEAD_SHARE);

  // divide o bloco do ato nos respiros obrigatórios
  const pieces = [];
  let pieceVoStart = voCursor;
  let cursorFrame = w.from + head;
  for (const b of myBreaks) {
    const voAtBreak = snap(
      pieceVoStart + (b.atFrame - cursorFrame) / FPS
    ).t;
    pieces.push({
      voFrom: pieceVoStart,
      voTo: voAtBreak,
      videoFrom: cursorFrame,
    });
    cursorFrame = Math.round(cursorFrame + (voAtBreak - pieceVoStart) * FPS) + b.holdFrames;
    pieceVoStart = voAtBreak;
  }
  pieces.push({ voFrom: pieceVoStart, voTo: end, videoFrom: cursorFrame });

  pieces.forEach((p, k) =>
    cues.push({
      act: w.act,
      part: pieces.length > 1 ? k + 1 : 0,
      voFrom: p.voFrom,
      voTo: p.voTo,
      videoFrom: p.videoFrom,
      videoTo: Math.round(p.videoFrom + (p.voTo - p.voFrom) * FPS),
      windowTo: w.to,
    })
  );
  voCursor = end;
});

/* ------------------------------------------------------ saídas */

const tc = (fr) => {
  const s = fr / FPS;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
const ts = (sec) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}.${String(
    Math.round((sec % 1) * 10)
  )}`;

const over = cues.filter((c) => c.videoTo > c.windowTo);
if (over.length) {
  console.error("blocos estourando a janela do ato:");
  over.forEach((c) => console.error(`  ${c.act}: ${tc(c.videoTo)} > ${tc(c.windowTo)}`));
  process.exit(1);
}

const ts2 = (sec) => sec.toFixed(3);
const body = cues
  .map(
    (c) => `  {
    act: ${JSON.stringify(c.act)},
    part: ${c.part},
    /** ${ts(c.voFrom)} a ${ts(c.voTo)} da locução */
    voFrom: ${ts2(c.voFrom)},
    voTo: ${ts2(c.voTo)},
    /** entra em ${tc(c.videoFrom)} e sai em ${tc(c.videoTo)} */
    from: ${c.videoFrom},
    durationInFrames: ${c.videoTo - c.videoFrom},
  },`
  )
  .join("\n");

const tsFile = `/**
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
export const NARRATION_DURATION = ${duration.toFixed(3)};

export const NARRATION_CUES: NarrationCue[] = [
${body}
];
`;

fs.mkdirSync(path.join(ROOT, "src", "audio"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "src", "audio", "narrationCues.ts"), tsFile, "utf8");

const md = [
  "# GIRAX · decupagem da narração",
  "",
  `Locução tratada: \`public/audio/narration.wav\` · ${duration.toFixed(1)} s · -17,7 LUFS · pico real -1,75 dBTP.`,
  "",
  "A leitura é contínua e mais curta que o vídeo, então ela foi dividida em blocos,",
  "um por ato. A sobra de tempo foi parada nas respirações que o vídeo já tem:",
  "um quarto antes da voz entrar em cada ato e o resto na pausa antes do GiroWipe.",
  "Todo corte entre blocos cai no meio de uma pausa real da locução.",
  "",
  "| bloco | ato | locução | entra no vídeo | sai | duração |",
  "| --- | --- | --- | --- | --- | --- |",
  ...cues.map(
    (c, i) =>
      `| ${String(i + 1).padStart(2, "0")} | ${c.act}${c.part ? ` (${c.part})` : ""} | ${ts(
        c.voFrom
      )} a ${ts(c.voTo)} | ${tc(c.videoFrom)} | ${tc(c.videoTo)} | ${(
        (c.videoTo - c.videoFrom) /
        FPS
      ).toFixed(1)} s |`
  ),
  "",
  "## Como corrigir o sincronismo",
  "",
  "Se um bloco entrar no ato errado, ajuste `WINDOWS` em `scripts/build-narration-cues.mjs`",
  "e rode `npm run cues`. Os cortes continuam caindo em pausa, nunca no meio de uma frase.",
  "",
].join("\n");

fs.writeFileSync(path.join(ROOT, "NARRACAO.md"), md, "utf8");

console.log(`\n${cues.length} blocos escritos em src/audio/narrationCues.ts`);
cues.forEach((c, i) =>
  console.log(
    `${String(i + 1).padStart(2, "0")}  ${c.act}${c.part ? ` (${c.part})` : ""}`.padEnd(42) +
      `loc ${ts(c.voFrom)}-${ts(c.voTo)}`.padEnd(20) +
      `video ${tc(c.videoFrom)}-${tc(c.videoTo)}`
  )
);
