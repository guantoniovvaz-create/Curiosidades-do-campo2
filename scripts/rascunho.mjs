// Rascunho do vídeo inteiro em quadros soltos (1 a cada EVERY, padrão 5) para revisar movimento antes do render: node scripts/rascunho.mjs <Comp> <pasta> [a-b]
// Usa REMOTION_TMP, CHROME, GL, SCALE (padrão 0.4) e CONC (padrão 4), como o render_trechos.mjs.
import fs from "node:fs";
import path from "node:path";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
const { bundle } = await import("@remotion/bundler");
const { renderFrames, selectComposition } = await import("@remotion/renderer");
const [comp, out, range] = process.argv.slice(2), browserExecutable = process.env.CHROME, chromiumOptions = { gl: process.env.GL || "swangle" }, inputProps = {};
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions, inputProps }), t0 = Date.now();
await renderFrames({ composition, serveUrl, outputDir: path.resolve(out), inputProps, imageFormat: "jpeg", jpegQuality: 88, everyNthFrame: Number(process.env.EVERY || 5), frameRange: range ? range.split("-").map(Number) : null, scale: Number(process.env.SCALE || 0.4), concurrency: Number(process.env.CONC || 4), browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, logLevel: "error", onStart: () => {}, onFrameUpdate: (n) => { if (n % 20 === 0) console.log(n, "quadros", ((Date.now() - t0) / 1000).toFixed(0) + "s"); } });
console.log("PRONTO", ((Date.now() - t0) / 1000).toFixed(0) + "s");
