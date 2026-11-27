/**
 * Renderiza cada ato isoladamente, para revisao por partes.
 *
 *   npm run render:acts
 *   npm run render:acts -- Act3
 */
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out", "acts");
const filter = process.argv[2];

fs.mkdirSync(OUT, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.join(ROOT, "src", "index.ts"),
});

const comps = (await getCompositions(serveUrl, { inputProps: {} })).filter(
  (c) => c.id.startsWith("Act") && (!filter || c.id.includes(filter))
);

for (const composition of comps) {
  const output = path.join(OUT, `${composition.id}.mp4`);
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: output,
    concurrency: 3,
    inputProps: {},
    overwrite: true,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct !== last && pct % 10 === 0) {
        last = pct;
        process.stdout.write(`${composition.id} ${pct}%\n`);
      }
    },
  });
  process.stdout.write(`pronto: ${output}\n`);
}

process.exit(0);
