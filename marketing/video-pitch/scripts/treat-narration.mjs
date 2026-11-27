/**
 * Tratamento da narração.
 *
 *   node scripts/treat-narration.mjs <arquivo de entrada>
 *
 * Entrada: qualquer formato que o ffmpeg do Remotion decodifique (opus, m4a, wav).
 * Saída:   public/audio/narration.wav, 48 kHz mono, pronto para a composição.
 *
 * A cadeia foi desenhada em cima da medição do material original:
 * voz escura e encorpada, energia concentrada em 120 a 400 Hz, presença
 * (2 a 5 kHz) cerca de 10 dB abaixo, piso de ruído em -80 dBFS e picos
 * raspando 0 dBFS. Por isso: corte de grave, limpeza do médio-grave,
 * recuperação de presença, de-esser para segurar a sibilância que o
 * realce traz junto, expansor leve, compressão e limitação.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SR = 48000;
const ROOT = process.cwd();
const input = process.argv[2];
if (!input) {
  console.error("uso: node scripts/treat-narration.mjs <arquivo de audio>");
  process.exit(1);
}

const work = fs.mkdtempSync(path.join(ROOT, "node_modules", ".narration-"));
const rawWav = path.join(work, "raw.wav");
const treatedWav = path.join(work, "treated.wav");
const outDir = path.join(ROOT, "public", "audio");
const outWav = path.join(outDir, "narration.wav");

/** O ffmpeg que acompanha o compositor do Remotion. */
const findFfmpeg = () => {
  const base = path.join(ROOT, "node_modules", "@remotion");
  const dir = fs
    .readdirSync(base)
    .find((d) => d.startsWith("compositor-"));
  if (!dir) throw new Error("compositor do Remotion não encontrado");
  const exe = path.join(base, dir, process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
  if (!fs.existsSync(exe)) throw new Error(`ffmpeg não encontrado em ${exe}`);
  return exe;
};
const FFMPEG = findFfmpeg();

const ff = (args) =>
  execFileSync(FFMPEG, ["-hide_banner", "-y", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });

/** O loudnorm imprime o relatório em stderr. */
const ffStderr = (args) => {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-y", ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg falhou");
  return r.stderr;
};

/* ----------------------------------------------------------- WAV */

const readWav = (file) => {
  const b = fs.readFileSync(file);
  let off = 12;
  let dataOff = 0;
  let dataLen = 0;
  let bits = 16;
  let fmtCode = 1;
  let channels = 1;
  let sampleRate = SR;
  while (off < b.length - 8) {
    const id = b.toString("ascii", off, off + 4);
    const sz = b.readUInt32LE(off + 4);
    if (id === "fmt ") {
      fmtCode = b.readUInt16LE(off + 8);
      channels = b.readUInt16LE(off + 10);
      sampleRate = b.readUInt32LE(off + 12);
      bits = b.readUInt16LE(off + 22);
    }
    if (id === "data") {
      dataOff = off + 8;
      dataLen = sz;
      break;
    }
    off += 8 + sz + (sz % 2);
  }
  const bytes = bits / 8;
  const frames = dataLen / bytes / channels;
  const x = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    const p = dataOff + i * channels * bytes;
    x[i] =
      fmtCode === 3
        ? b.readFloatLE(p)
        : bits === 24
        ? ((b.readUInt8(p) | (b.readUInt8(p + 1) << 8) | (b.readInt8(p + 2) << 16)) /
          8388608)
        : b.readInt16LE(p) / 32768;
  }
  return { x, sampleRate };
};

const writeWavFloat = (file, x) => {
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + x.length * 4, 4);
  head.write("WAVE", 8);
  head.write("fmt ", 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(3, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(SR, 24);
  head.writeUInt32LE(SR * 4, 28);
  head.writeUInt16LE(4, 32);
  head.writeUInt16LE(32, 34);
  head.write("data", 36);
  head.writeUInt32LE(x.length * 4, 40);
  const body = Buffer.alloc(x.length * 4);
  for (let i = 0; i < x.length; i++) body.writeFloatLE(x[i], i * 4);
  fs.writeFileSync(file, Buffer.concat([head, body]));
};

/* ------------------------------------------------- biquads (RBJ) */

const biquad = (x, { b0, b1, b2, a0, a1, a2 }) => {
  const y = new Float32Array(x.length);
  const B0 = b0 / a0;
  const B1 = b1 / a0;
  const B2 = b2 / a0;
  const A1 = a1 / a0;
  const A2 = a2 / a0;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = B0 * x[i] + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = v;
    y[i] = v;
  }
  return y;
};

const highpass = (x, fc, Q = 0.707) => {
  const w = (2 * Math.PI * fc) / SR;
  const c = Math.cos(w);
  const al = Math.sin(w) / (2 * Q);
  return biquad(x, {
    b0: (1 + c) / 2,
    b1: -(1 + c),
    b2: (1 + c) / 2,
    a0: 1 + al,
    a1: -2 * c,
    a2: 1 - al,
  });
};

const lowpass = (x, fc, Q = 0.707) => {
  const w = (2 * Math.PI * fc) / SR;
  const c = Math.cos(w);
  const al = Math.sin(w) / (2 * Q);
  return biquad(x, {
    b0: (1 - c) / 2,
    b1: 1 - c,
    b2: (1 - c) / 2,
    a0: 1 + al,
    a1: -2 * c,
    a2: 1 - al,
  });
};

const peaking = (x, fc, gainDb, Q) => {
  const A = Math.pow(10, gainDb / 40);
  const w = (2 * Math.PI * fc) / SR;
  const c = Math.cos(w);
  const al = Math.sin(w) / (2 * Q);
  return biquad(x, {
    b0: 1 + al * A,
    b1: -2 * c,
    b2: 1 - al * A,
    a0: 1 + al / A,
    a1: -2 * c,
    a2: 1 - al / A,
  });
};

const highshelf = (x, fc, gainDb, S = 0.8) => {
  const A = Math.pow(10, gainDb / 40);
  const w = (2 * Math.PI * fc) / SR;
  const c = Math.cos(w);
  const al = (Math.sin(w) / 2) * Math.sqrt((A + 1 / A) * (1 / S - 1) + 2);
  const t = 2 * Math.sqrt(A) * al;
  return biquad(x, {
    b0: A * (A + 1 + (A - 1) * c + t),
    b1: -2 * A * (A - 1 + (A + 1) * c),
    b2: A * (A + 1 + (A - 1) * c - t),
    a0: A + 1 - (A - 1) * c + t,
    a1: 2 * (A - 1 - (A + 1) * c),
    a2: A + 1 - (A - 1) * c - t,
  });
};

/* -------------------------------------------------- dinâmica */

const envelope = (x, attackMs, releaseMs) => {
  const ca = Math.exp(-1 / ((attackMs / 1000) * SR));
  const cr = Math.exp(-1 / ((releaseMs / 1000) * SR));
  const e = new Float32Array(x.length);
  let v = 0;
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]);
    v = a > v ? ca * v + (1 - ca) * a : cr * v + (1 - cr) * a;
    e[i] = v;
  }
  return e;
};

const dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const lin = (d) => Math.pow(10, d / 20);

/** De-esser: separa a banda alta, comprime só ela e recombina. */
const deEsser = (x, fc, thresholdDb, ratio) => {
  const low = lowpass(lowpass(x, fc), fc);
  const high = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) high[i] = x[i] - low[i];
  const env = envelope(high, 1.5, 45);
  const out = new Float32Array(x.length);
  let reduced = 0;
  for (let i = 0; i < x.length; i++) {
    const over = dB(env[i]) - thresholdDb;
    let g = 1;
    if (over > 0) {
      g = lin(-over * (1 - 1 / ratio));
      reduced++;
    }
    out[i] = low[i] + high[i] * g;
  }
  return { out, pct: (100 * reduced) / x.length };
};

/** Expansor suave: limpa o respiro entre as frases sem cortar a cauda. */
const expander = (x, thresholdDb, ratio) => {
  const env = envelope(x, 4, 160);
  const out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const under = thresholdDb - dB(env[i]);
    out[i] = under > 0 ? x[i] * lin(-under * (ratio - 1)) : x[i];
  }
  return out;
};

const compressor = (x, thresholdDb, ratio, attackMs, releaseMs, kneeDb) => {
  const env = envelope(x, attackMs, releaseMs);
  const out = new Float32Array(x.length);
  let maxGr = 0;
  for (let i = 0; i < x.length; i++) {
    const l = dB(env[i]);
    const over = l - thresholdDb;
    let gr = 0;
    if (over > kneeDb / 2) gr = over * (1 - 1 / ratio);
    else if (over > -kneeDb / 2) {
      const k = over + kneeDb / 2;
      gr = ((1 - 1 / ratio) * k * k) / (2 * kneeDb);
    }
    if (gr > maxGr) maxGr = gr;
    out[i] = x[i] * lin(-gr);
  }
  return { out, maxGr };
};

/**
 * Limitador com lookahead: mínimo deslizante do ganho desejado, depois
 * recuperação com uma constante de tempo. Só reduz onde precisa e volta
 * rápido, em vez de arrastar o nível inteiro para baixo.
 */
const limiter = (x, ceilingDb, lookaheadMs = 5, releaseMs = 80) => {
  const la = Math.max(1, Math.round((lookaheadMs / 1000) * SR));
  const ceiling = lin(ceilingDb);
  const n = x.length;
  const want = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.abs(x[i]);
    want[i] = a > ceiling ? ceiling / a : 1;
  }
  // mínimo deslizante sobre a janela de lookahead
  const minG = new Float32Array(n);
  const dq = new Int32Array(n);
  let head = 0;
  let tail = 0;
  for (let i = 0; i < n; i++) {
    while (tail > head && want[dq[tail - 1]] >= want[i]) tail--;
    dq[tail++] = i;
    const from = i - la + 1;
    while (dq[head] < from) head++;
    minG[Math.max(0, from)] = want[dq[head]];
  }
  for (let i = Math.max(0, n - la + 1); i < n; i++) minG[i] = want[i];

  const cr = Math.exp(-1 / ((releaseMs / 1000) * SR));
  const ca = Math.exp(-1 / ((lookaheadMs / 1000) * SR));
  const out = new Float32Array(n);
  let g = 1;
  let worst = 0;
  for (let i = 0; i < n; i++) {
    const t = minG[i];
    g = t < g ? ca * g + (1 - ca) * t : cr * g + (1 - cr) * t;
    if (g < 1) {
      const red = -dB(g);
      if (red > worst) worst = red;
    }
    out[i] = x[i] * Math.min(g, want[i]);
  }
  limiter.lastReduction = worst;
  return out;
};

/* ------------------------------------------------------ pipeline */

console.log(`entrada: ${input}`);
ff(["-i", input, "-ac", "1", "-ar", String(SR), "-c:a", "pcm_s16le", rawWav]);

const { x: raw } = readWav(rawWav);
console.log(`  ${(raw.length / SR).toFixed(2)} s · ${raw.length} amostras`);

let s = raw;
s = highpass(s, 100);                // rumble e manuseio do celular
s = peaking(s, 240, -5.5, 0.9);      // tira o barro do médio-grave
s = peaking(s, 460, -2.5, 1.2);      // tira o nasal/caixa
s = peaking(s, 3100, 5.5, 0.8);      // devolve a presença que o opus comeu
s = highshelf(s, 6800, 2.5, 0.7);    // um pouco de ar, sem exagero
const de = deEsser(s, 5200, -26, 3.5);
s = de.out;
s = expander(s, -52, 1.6);
/* Dois estágios: um lento para o corpo da voz, um rápido para os
   estouros de plosiva, que são o que impede a voz de subir de nível. */
const body = compressor(s, -24, 3, 10, 180, 8);
s = body.out;
const peaks = compressor(s, -15, 6, 1, 70, 4);
s = peaks.out;
for (let i = 0; i < s.length; i++) s[i] *= lin(6);  // makeup

console.log(`  de-esser atuando em ${de.pct.toFixed(1)}% das amostras`);
console.log(
  `  compressão: corpo ${body.maxGr.toFixed(1)} dB · picos ${peaks.maxGr.toFixed(1)} dB`
);

writeWavFloat(treatedWav, s);

/**
 * Alvo de loudness. Em vez de deixar o loudnorm entrar em modo dinâmico e
 * aplicar a compressão dele por cima da minha, eu meço, aplico o ganho exato
 * e seguro os picos no meu próprio limitador.
 */
const measure = (file) => {
  const out = ffStderr([
    "-i",
    file,
    "-af",
    "loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json",
    "-f",
    "null",
    "-",
  ]);
  return JSON.parse(out.slice(out.lastIndexOf("{"), out.lastIndexOf("}") + 1));
};

const before = measure(treatedWav);
console.log(
  `  medido: ${before.input_i} LUFS · pico real ${before.input_tp} dBTP · LRA ${before.input_lra}`
);

const TARGET_LUFS = -16;
const gainDb = TARGET_LUFS - Number(before.input_i);
for (let i = 0; i < s.length; i++) s[i] *= lin(gainDb);
s = limiter(s, -2.0, 6, 90);
console.log(`  limitador: ${limiter.lastReduction.toFixed(1)} dB de redução no pico`);
console.log(`  ganho para o alvo: ${gainDb >= 0 ? "+" : ""}${gainDb.toFixed(2)} dB`);

fs.mkdirSync(outDir, { recursive: true });
writeWavFloat(treatedWav, s);
ff(["-i", treatedWav, "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", outWav]);

const after = measure(outWav);
fs.rmSync(work, { recursive: true, force: true });

const size = fs.statSync(outWav).size;
console.log(`saída: public/audio/narration.wav · ${(size / 1048576).toFixed(1)} MB`);
console.log(
  `verificado: ${after.input_i} LUFS · pico real ${after.input_tp} dBTP · LRA ${after.input_lra}`
);
