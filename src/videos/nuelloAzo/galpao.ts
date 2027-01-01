// GALPÃO do reel do Trinador com a bancada limpa e outro quadro na parede (pé de milho a giz). Bancada: tampo em y 0,92, x -0,9..0,9, z -0,35..0,35.
import * as THREE from "three";
import { Galpao as Base } from "../trinador/galpao";
import { ctex, lamb } from "../trinador/cen_base";
import { raizes, linha } from "./plantas";
import { Mundo } from "./contrato";
const gizTex = () => ctex("azoGiz", 1500, 1100, (g, r) => { g.fillStyle = "#24493c"; g.fillRect(0, 0, 1500, 1100); for (let i = 0; i < 60; i++) { const x = r() * 1500, y = r() * 1100, R = 80 + 220 * r(), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, "rgba(214,236,222,0.07)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (const [X, L, n] of [[430, 190, 7], [1070, 330, 15]] as number[][]) { linha(g, [[X, 560], [X, 150]], 13, "#c8f0b0"); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = 470 - i * 52; linha(g, [[X, y], [X + s * 80, y - 70], [X + s * 160, y - 40]], 9, "#a8dc90"); } for (let i = 0; i < n; i++) { const d = (i / (n - 1)) * 2 - 1, q: [number, number][] = []; for (let j = 0; j <= 10; j++) { const u = j / 10; q.push([X + d * L * 0.62 * Math.pow(u, 0.8) + 8 * Math.sin(u * 7 + i), 566 + L * u * (1 - 0.34 * Math.abs(d))]); } linha(g, q, 7, "#fff2cc"); } }
  linha(g, [[90, 562], [1410, 566]], 9, "rgba(255,214,140,0.9)"); g.globalCompositeOperation = "source-atop"; for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(36,73,60,${0.2 + 0.5 * r()})`; g.fillRect(r() * 1500, r() * 1100, 1 + 4 * r(), 1 + 2 * r()); } g.globalCompositeOperation = "source-over"; void raizes; });
export class Galpao implements Mundo {
  b = new Base(); root = this.b.root;
  constructor() {
    const R = this.root, B = new THREE.Box3(), s = new THREE.Vector3(), c = new THREE.Vector3(); R.updateMatrixWorld(true);
    for (const o of [...R.children]) { if (o instanceof THREE.Light || !(o instanceof THREE.Mesh || o instanceof THREE.Group)) continue; if (Math.abs(o.position.y - 1.75) < 0.01 && Math.abs(o.position.z + 1.95) < 0.01) { o.visible = false; continue; } if (o instanceof THREE.Group && o.position.z < -1.8 && Math.abs(o.position.x) < 0.5 && o.position.y > 1.3 && o.position.y < 2.3) { o.visible = false; continue; } if (o instanceof THREE.InstancedMesh) o.computeBoundingBox(); B.setFromObject(o); B.getSize(s); B.getCenter(c); if (B.min.y > 0.84 && B.max.y > 0.935 && c.y < 1.35 && Math.abs(c.x) < 0.9 && Math.abs(c.z) < 0.42 && s.x < (o instanceof THREE.InstancedMesh ? 1.6 : 0.9) && s.y < 0.5) o.visible = false; }
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), lamb({ map: gizTex() })), m = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.22, 0.04), lamb({ color: "#b87c46" })); q.position.set(0, 1.75, -1.93); m.position.set(0, 1.75, -1.965); R.add(q, m);
  }
  update(t: number, cam: THREE.Camera, _pl: string) { this.b.update(t, cam, "s30"); }
  amb(p: THREE.Vector3) { return this.b.amb(p); }
  grade() { return this.b.grade(); }
}
