// Lista os planos (quadro inicial e final) e grava planos.json para o build.py. Uso, na raiz: node audio_psn_bateria/planos.mjs
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const o = path.resolve(".rtmp/h_planos.mjs"); await build({ entryPoints: ["src/videos/psnBateria/historia.ts"], bundle: true, format: "esm", platform: "node", outfile: o, logLevel: "error" });
const H = await import(pathToFileURL(o)); const P = H.PLANOS.map((p, i) => { const a = Math.ceil(p.a * 30 - 3e-3), b = Math.ceil(H.fim(i) * 30 - 3e-3) - 1; console.log(i, p.id, a, b, ((b - a + 1) / 30).toFixed(2)); return { id: p.id, a: a / 30, b: (b + 1) / 30 }; });
fs.writeFileSync("audio_psn_bateria/planos.json", JSON.stringify({ dur: H.DUR, t0: H.TT0, planos: P })); console.log("DUR", H.DUR, Math.round(H.DUR * 30));
