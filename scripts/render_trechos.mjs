// Renderiza só alguns trechos de uma composição (um bundle só para todos): node scripts/render_trechos.mjs <Comp> <pasta> <a-b,a-b,...>
// Rascunho em movimento (prévia barata do vídeo inteiro antes do render): SCALE=0.25.
// Saída: <pasta>/seg_<a>-<b>.mp4 (sem som, crf 12). Usa REMOTION_TMP, CHROME e GL como o bridge-stills.mjs.
import fs from "node:fs";
import path from "node:path";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");
const [comp, out, ranges] = process.argv.slice(2);
const browserExecutable = process.env.CHROME, chromiumOptions = { gl: process.env.GL || "swangle" }, inputProps = JSON.parse(process.env.PROPS || "{}");
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions, inputProps });
for (const r of ranges.split(",")) {
  const [a, b] = r.split("-").map(Number), t0 = Date.now(), tmp = path.join(out, `parcial_${r}.mp4`);
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 12, muted: true, frameRange: [a, b], outputLocation: tmp, inputProps, scale: Number(process.env.SCALE || 1), browserExecutable, chromiumOptions, concurrency: Number(process.env.CONC || 4), timeoutInMilliseconds: 180000, logLevel: "error" });
  fs.renameSync(tmp, path.join(out, `seg_${r}.mp4`));
  console.log("ok", r, ((Date.now() - t0) / 1000).toFixed(0) + "s", new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" }));
}
console.log("PRONTO");
