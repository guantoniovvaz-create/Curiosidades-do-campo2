// PEDRAS DO FUNDO (agente do acabamento): pedregulho lascado, com craquelado, limo em cima, brilho na borda e escuro embaixo.
import * as THREE from "three";
import { TAU, U, ctex, fbm, lamb, rnd } from "../mundoBoi/pedra";
import { V3, cl, mix } from "./contrato";
import { subagua } from "./cen_agua";

/** pele da pedra: mancha, grão, rachadura com beiço claro, liquen */
export const rochaTex = () => ctex("acaRocha", 512, 512, (g, r) => {
  const S = 512, V = (R: number, f: (x: number, y: number) => void) => { const x = r() * S, y = r() * S; for (const a of [0, S, -S]) for (const b of [0, S, -S]) if (x + a > -R && x + a < S + R && y + b > -R && y + b < S + R) f(x + a, y + b); };
  g.fillStyle = "#a9a596"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 120; i++) { const R = U(r, 18, 80), c = r() > 0.55 ? "214,208,186" : r() > 0.45 ? "92,88,82" : "150,150,112", a = U(r, 0.16, 0.36); V(R, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 900; i++) { const s = U(r, 1, 3.4), c = r() > 0.5 ? "rgba(62,56,52,0.45)" : "rgba(240,234,214,0.5)"; V(5, (x, y) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }); }
  g.lineCap = g.lineJoin = "round";
  for (let i = 0; i < 6; i++) { const P: number[][] = [[0, 0]]; let a = r() * TAU, w = U(r, 2.2, 4); const n = 5 + Math.floor(r() * 5), ram = 2 + Math.floor(r() * 3), Q: number[][] = []; for (let k = 0; k < n; k++) { a += U(r, -0.75, 0.75); const L = U(r, 16, 38), p = P[k]; P.push([p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]); if (k === ram) { const b = a + (r() > 0.5 ? 0.9 : -0.9); Q.push(P[k + 1], [P[k + 1][0] + Math.cos(b) * 26, P[k + 1][1] + Math.sin(b) * 26], [P[k + 1][0] + Math.cos(b + 0.4) * 48, P[k + 1][1] + Math.sin(b + 0.4) * 48]); } }
    V(260, (x, y) => { for (const [L, k] of [[P, 1], [Q, 0.6]] as [number[][], number][]) for (const [o, c, e] of [[w * 0.8, "rgba(246,240,220,0.42)", 0.9], [0, "rgba(38,34,34,0.62)", 1]] as [number, string, number][]) { g.strokeStyle = c; g.lineWidth = w * k * e; g.beginPath(); L.forEach((q, j) => (j ? g.lineTo(x + q[0] + o * 0.5, y + q[1] + o) : g.moveTo(x + q[0] + o * 0.5, y + q[1] + o))); g.stroke(); } }); w *= 0.9; }
  for (let i = 0; i < 16; i++) { const R = U(r, 8, 22), c = r() > 0.5 ? "172,190,120" : "206,204,160"; V(26, (x, y) => { for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; g.fillStyle = `rgba(${c},0.42)`; g.beginPath(); g.arc(x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.5, R * 0.42, 0, TAU); g.fill(); } }); }
});

/** pedregulho em volta da origem: bola aparada por planos (faces largas, quina macia) */
export const rocha = (sem: number, esc: V3, det = 6) => {
  const pl = Array.from({ length: 11 }, (_, k) => { const a = (k / 11) * TAU * 2.4 + rnd(sem * 3.1 + k * 1.7) * 1.1, y = mix(-0.25, 0.97, rnd(sem * 1.3 + k * 2.9)), c = Math.sqrt(1 - y * y); return [Math.cos(a) * c, y, Math.sin(a) * c, 0.72 + 0.2 * rnd(sem + k * 0.73)]; });
  const smin = (a: number, b: number, k: number) => { const h = cl(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); };
  const raio = (x: number, y: number, z: number) => { let q = 1 + 0.22 * (fbm(x * 1.5 + sem + 9, y * 1.5 + z * 1.3 + sem * 2 + 9, 3) - 0.5) * 2; for (const p of pl) { const d = x * p[0] + y * p[1] + z * p[2]; if (d > 0.12) q = smin(q, p[3] / d, 0.06); } return q + 0.05 * (fbm(x * 4 + sem * 3, y * 4 + z * 3.1 + 5, 3) - 0.5); };
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, C: number[] = [], d = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const pt = (o: THREE.Vector3, v: THREE.Vector3) => { const l = 1 / Math.max(1e-6, v.length()), x = v.x * l, y = v.y * l, z = v.z * l, q = raio(x, y, z); return o.set(x * q * esc[0], y * q * esc[1], z * q * esc[2]); }, m = (esc[0] + esc[1] + esc[2]) / 3;
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); t1.set(d.y, -d.x + 1e-3, 0.2).cross(d).normalize(); t2.crossVectors(d, t1); pt(a, d); pt(b, c.copy(d).addScaledVector(t1, 0.07)); const e = b.clone().sub(a); pt(b, c.copy(d).addScaledVector(t2, 0.07)); const f = b.clone().sub(a); e.cross(f).normalize(); if (e.dot(d) < 0) e.negate(); p.setXYZ(i, a.x, a.y, a.z); n.setXYZ(i, e.x, e.y, e.z); u.setXY(i, (Math.atan2(d.x, d.z) / TAU) * 8 * m, d.y * 2.2 * m); const s = mix(0.42, 1.08, cl((d.y + 0.55) / 1.1)) * (0.93 + 0.14 * fbm(d.x * 3 + 7, d.y * 3 + d.z * 2 + 7, 2)); C.push(s, s, s); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); return g;
};
/** material da pedra: limo onde a face olha para cima e fio de luz na borda */
export const rochaMat = (cor = "#ffffff", limo = 1) => {
  const m = subagua(lamb({ map: rochaTex(), color: cor, vertexColors: true }), { caus: 1.1 }), b = m.onBeforeCompile, L = { value: limo };
  m.onBeforeCompile = (s, r) => { b.call(m, s, r); s.uniforms.uLimo = L; s.fragmentShader = "uniform float uLimo;\n" + s.fragmentShader.replace("if (vAg.y < 0.01 && vAg.z < 0.012) {", `{ vec3 nL = inverseTransformDirection(normal, viewMatrix), VL = normalize(cameraPosition - vAg); float mg = texture2D(map, vMapUv*1.7+0.31).g, k = smoothstep(0.40,0.60, nL.y + (mg-0.38)*1.5)*uLimo, lz = dot(gl_FragColor.rgb, vec3(0.3333));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.30,0.52,0.09)*(0.30+1.7*lz), k*0.88); float bo = pow(1.0-abs(dot(nL,VL)), 2.6); gl_FragColor.rgb += vec3(0.60,0.82,0.50)*bo*0.42*smoothstep(-0.15,0.55,nL.y); }
      if (vAg.y < 0.01 && vAg.z < 0.012) {`); };
  m.customProgramCacheKey = () => "acaRocha"; return m;
};
