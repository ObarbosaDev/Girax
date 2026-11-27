/**
 * Gera um frame estatico de cada cena e escreve o STORYBOARD.md,
 * para conferencia visual antes do render completo.
 *
 *   npm run storyboard
 *   npm run storyboard -- 03-2-bandeja     (so as cenas que casam com o filtro)
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { SCENES, tc } from "./scenes.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "storyboard");
const filter = process.argv[2];
const scenes = filter ? SCENES.filter((s) => s.id.includes(filter)) : SCENES;

fs.mkdirSync(OUT, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.join(ROOT, "src", "index.ts"),
  onProgress: (p) => {
    if (p % 25 === 0) process.stdout.write(`bundle ${p}%\n`);
  },
});

const composition = await selectComposition({
  serveUrl,
  id: "GiraxPitch",
  inputProps: {},
});

for (const [i, s] of scenes.entries()) {
  const output = path.join(OUT, `${s.id}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame: s.frame,
    imageFormat: "png",
    inputProps: {},
    overwrite: true,
  });
  process.stdout.write(
    `[${String(i + 1).padStart(2, "0")}/${scenes.length}] ${s.id} · frame ${s.frame} · ${tc(s.frame)}\n`
  );
}

if (!filter) {
  const lines = [
    "# GIRAX · storyboard do vídeo-pitch",
    "",
    "Um frame estático por cena, gerado com `npm run storyboard`.",
    "Composição `GiraxPitch`: 1920x1080, 30 fps, 14070 frames (7 min 49 s).",
    "",
    "| # | ato | cena | tempo | frame | still |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  SCENES.forEach((s, i) => {
    lines.push(
      `| ${String(i + 1).padStart(2, "0")} | ${s.act} | ${s.title} | ${tc(s.frame)} | ${s.frame} | ![${s.id}](storyboard/${s.id}.png) |`
    );
  });
  lines.push(
    "",
    "## Direção de som",
    "",
    "- Trilha: pulso mínimo eletrônico a cerca de 90 bpm, grave e seco, sem melodia chamativa.",
    "- Clique de catraca a cada marca do mostrador.",
    "- Estalo de relé em cada corte seco.",
    "- Sopro grave no GiroWipe.",
    "- Tique abafado de máquina de escrever nas tags mono.",
    "- Rolamento metálico curto nos odômetros.",
    "- Silêncio total: 1 s antes da cena 3.2 (frame 5450) e 1 s antes do fechamento 7.1 (frame 13440).",
    "",
    "A narração entra em blocos, um por ato; os tempos estão em `NARRACAO.md`.",
    "A faixa em `public/audio/track.wav` é um placeholder silencioso de 469 s.",
    "Troque o arquivo mantendo o nome para ouvir a trilha definitiva no render.",
    ""
  );
  fs.writeFileSync(path.join(ROOT, "STORYBOARD.md"), lines.join("\n"), "utf8");
  process.stdout.write("STORYBOARD.md escrito\n");
}

process.exit(0);
