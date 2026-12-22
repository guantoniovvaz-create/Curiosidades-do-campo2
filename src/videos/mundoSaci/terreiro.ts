import * as THREE from "three";
import { Luz, Mundo } from "./contrato";
/** PROVISÓRIO: o agente do cenário substitui este arquivo inteiro (contrato em contrato.ts, planta em ROTEIRO.md) */
export class Terreiro implements Mundo {
  root = new THREE.Group();
  constructor() { this.root.add(new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#6a5a48" })), new THREE.HemisphereLight("#8fa6ff", "#4a3a3a", 2)); }
  update(_t: number, _cam: THREE.Camera, _plano: string) {}
  luzes(): Luz[] { return []; }
  amb() { return new THREE.Color(0.6, 0.62, 0.85); }
  grade(): "day" | "golden" { return "golden"; }
}
