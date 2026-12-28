// provisório: o agente do cenário substitui este arquivo
import * as THREE from "three";
import type { Luz, Mundo } from "./contrato";
export class Barrilao implements Mundo {
  root = new THREE.Group();
  constructor() { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#b98a58" })); this.root.add(m, new THREE.HemisphereLight("#ffffff", "#997755", 2)); }
  update(_t: number, _cam: THREE.Camera, _plano: string): void {}
  luzes(): Luz[] { return []; }
  amb(_p: THREE.Vector3): THREE.Color { return new THREE.Color(1, 1, 1); }
  grade(): "day" | "golden" { return "day"; }
}
