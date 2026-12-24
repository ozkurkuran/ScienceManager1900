// ScienceManager1900 · Grafik v4 · painted diorama kit (labs for every era, period characters).
// Same builders as tools" world2.js, typed for the live layer. Budgets: person <= 4k triangles,
// lab <= 20k triangles, textures 512 px, no transmission materials (one render pass on phones).
import * as THREE from "three";
import { device } from "./worldKit";
import { ceilingLamp } from "./worldPeriod";
import type { RoomLook } from "../../../components/roomLook";
type V = number;
const MAT = {
  brass: new THREE.MeshStandardMaterial({ color: "#c9a24a", metalness: 0.85, roughness: 0.3 }),
  steel: new THREE.MeshStandardMaterial({ color: "#8a9096", metalness: 0.7, roughness: 0.4 }),
  black: new THREE.MeshStandardMaterial({ color: "#1e2226", metalness: 0.3, roughness: 0.5 }),
  paper: new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 0.9 }),
};

const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const B = (w: V, h: V, d: V, mat: THREE.Material, x: V, y: V, z: V) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);

// ---------- painted canvas textures ----------
type Draw = (g: CanvasRenderingContext2D, w: V, h: V, rnd: () => V) => void;
function tex(w: V, h: V, draw: Draw, rep: [V, V] = [1, 1]) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  draw(g, w, h, rnd);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function blotches(g: CanvasRenderingContext2D, w: V, h: V, rnd: () => V, cols: string[], n: V, rmin: V, rmax: V, a: V) {
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = rmin + rnd() * (rmax - rmin); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = cols[Math.floor(rnd() * cols.length)]; gr.addColorStop(0, c.replace(")", `,${a})`).replace("rgb", "rgba")); gr.addColorStop(1, c.replace(")", ",0)").replace("rgb", "rgba")); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
const T: Record<string, THREE.CanvasTexture> = {};
const plaster = () => T.plaster ??= tex(512, 512, (g, w, h, rnd) => { g.fillStyle = "#4d6f7a"; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, ["rgb(96,132,140)", "rgb(58,86,96)", "rgb(120,146,140)"], 160, 20, 90, 0.25); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.04})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [2, 1]);
const boards = () => T.boards ??= tex(512, 512, (g, w, h, rnd) => {
  const cols = ["#9a6538", "#8e5c33", "#a46c3c", "#93603a", "#875631"];
  const n = 10; for (let i = 0; i < n; i++) { const y = i * h / n; let x = 0; while (x < w) { const len = 260 + rnd() * 420; g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, y, len, h / n); blotches(g, len, h / n, rnd, ["rgb(70,40,18)", "rgb(190,130,80)"], 6, 10, 60, 0.18); g.fillStyle = "rgba(40,20,8,.55)"; g.fillRect(x, y, 2, h / n); x += len; }
    g.fillStyle = "rgba(30,14,4,.6)"; g.fillRect(0, y, w, 3); g.fillStyle = "rgba(255,220,170,.10)"; g.fillRect(0, y + 3, w, 2); }
  for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(60,30,10,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd(); g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6 * rnd(), w * 2 / 3, y - 6 * rnd(), w, y + 3); g.stroke(); }
}, [1.6, 1.6]);
const wainscot = () => T.wains ??= tex(512, 256, (g, w, h, rnd) => { g.fillStyle = "#6a3d20"; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { const x = 12 + k * w / 4; g.fillStyle = "#5a321a"; g.fillRect(x, 26, w / 4 - 24, h - 52); g.fillStyle = "rgba(255,200,140,.12)"; g.fillRect(x, 26, w / 4 - 24, 3); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, h - 29, w / 4 - 24, 3); } blotches(g, w, h, rnd, ["rgb(40,20,8)", "rgb(150,90,50)"], 40, 10, 50, 0.15); g.fillStyle = "#7a4a28"; g.fillRect(0, 0, w, 12); }, [4, 1]);
const chalk = () => T.chalk ??= tex(512, 280, (g, w0, h0, rnd) => {
  g.scale(0.5, 0.5); const w = w0 * 2, h = h0 * 2;
  g.fillStyle = "#25402f"; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, ["rgb(60,90,70)", "rgb(20,40,28)"], 60, 30, 140, 0.35);
  g.strokeStyle = "rgba(235,240,230,.85)"; g.lineWidth = 4; g.lineCap = "round";
  // diagrams only (no letters): spectrum curve, axes, prism sketch, circle diagram
  g.beginPath(); g.moveTo(70, 470); g.lineTo(70, 90); g.moveTo(70, 470); g.lineTo(520, 470); g.stroke();
  g.beginPath(); for (let i = 0; i <= 60; i++) { const x = 80 + i * 7.3, t = i / 60; const y = 460 - 340 * Math.pow(t, 2.2) * Math.exp(-6 * t) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(640, 420); g.lineTo(760, 180); g.lineTo(880, 420); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(560, 300); g.lineTo(705, 300); g.stroke();
  ["rgba(240,120,110,.85)", "rgba(240,210,110,.85)", "rgba(140,220,150,.85)", "rgba(120,170,240,.85)"].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.moveTo(815, 300 + i * 10); g.lineTo(980, 330 + i * 34); g.stroke(); });
  g.strokeStyle = "rgba(235,240,230,.6)"; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(300, 200, 20 + i * 14, -0.4, 1.2); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.06)"; for (let i = 0; i < 25; i++) g.fillRect(rnd() * w, rnd() * h, 80 + rnd() * 160, 10 + rnd() * 20);
});
const rug = () => T.rug ??= tex(512, 384, (g, w, h, rnd) => { g.fillStyle = "#7a2c26"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a24a"; g.lineWidth = 10; g.strokeRect(22, 22, w - 44, h - 44); g.strokeStyle = "#3a1410"; g.lineWidth = 6; g.strokeRect(44, 44, w - 88, h - 88); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? "rgba(201,162,74,.35)" : "rgba(30,60,80,.35)"; g.beginPath(); const x = 80 + i * 44, y = 80 + j * 44; g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } blotches(g, w, h, rnd, ["rgb(40,10,8)", "rgb(160,80,60)"], 40, 20, 80, 0.2); });
const contact = () => T.contact ??= tex(128, 128, (g, w) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(10,5,2,.55)"); gr.addColorStop(1, "rgba(10,5,2,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const shaft = () => T.shaft ??= tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,230,180,.0)"); gr.addColorStop(0.2, "rgba(255,226,170,.35)"); gr.addColorStop(1, "rgba(255,226,170,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// soft contact shadow ("painted ambient occlusion") under an object
function aoBlob(sx: V, sz: V, x: V, z: V, y = 0.014, op = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: contact(), transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; return m; }

// ---------- characters ----------
// look: skin, hair, style (short|parted|bun|long|bald), beard, glasses, sex (m|f)
// opts: era (1900|1955|2020|2041), age (20..80), coat (lab coat override), pose (stand|desk)
type Look = { sex: "m" | "f"; skin: string; hair: string; style: "short" | "parted" | "bun" | "long" | "bald"; beard?: "mustache" | "full"; age: V; outfit: string; glasses?: boolean };
export type Era = 1900 | 1955 | 2020 | 2041;
export const LOOKS2: Record<string, Look> = {
  halil: { sex: "m", skin: "#e0ab86", hair: "#3a2618", style: "parted", beard: "mustache", age: 45, outfit: "#2b2f3a" },
  leyla: { sex: "f", skin: "#e8b896", hair: "#2a1a12", style: "bun", age: 34, outfit: "#3d2a3a" },
  ece: { sex: "f", skin: "#eec09e", hair: "#5a3418", style: "bun", age: 29, outfit: "#5a2b45" },
  deniz: { sex: "m", skin: "#d9a07a", hair: "#141010", style: "short", age: 31, outfit: "#1f2f4a" },
  leo: { sex: "m", skin: "#7a4a2e", hair: "#141010", style: "short", beard: "full", age: 38, outfit: "#2b3a2e" },
  ada: { sex: "f", skin: "#f0c8a8", hair: "#a8441c", style: "long", age: 26, outfit: "#2c4a6a" },
  rosa: { sex: "f", skin: "#e9bfa0", hair: "#5a4632", style: "bun", age: 62, outfit: "#4a3a5a", glasses: true },
  sarp: { sex: "m", skin: "#e3b08a", hair: "#6a5a4a", style: "bald", age: 66, outfit: "#33373e", glasses: true },
  halit: { sex: "m", skin: "#e3b08a", hair: "#5a4a3a", style: "bald", beard: "full", age: 72, outfit: "#3a3a3a" },
  ali: { sex: "m", skin: "#8a5a3a", hair: "#141010", style: "short", age: 27, outfit: "#3a3f4a" },
  nora: { sex: "f", skin: "#e8b896", hair: "#7a3a1a", style: "long", age: 41, outfit: "#5a4a3a", glasses: true },
};
const mix = (a: string, b: string, t: V) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export function person2(look = "ece", opts: { era?: Era; age?: V; coat?: string; labcoat?: boolean; pose?: "stand" | "desk"; hat?: boolean } = {}) {
  const L = LOOKS2[look] ?? LOOKS2.ece; const era = opts.era ?? 1900; const age = opts.age ?? L.age ?? 35;
  const g = new THREE.Group(); const f = L.sex === "f";
  const gray = Math.max(0, Math.min(1, (age - 42) / 28)); // hair whitens 42 -> 70
  const hairC = mix(L.hair, "#e6e3de", gray);
  const skin = M({ color: L.skin, roughness: 0.62 }), hair = M({ color: hairC, roughness: 0.95 });
  const outfitC = opts.coat || (era >= 1955 && opts.labcoat !== false ? "#f1f0ea" : L.outfit);
  const outfit = M({ color: outfitC, roughness: 0.82 }), dark = M({ color: mix(L.outfit, "#0c0c0e", 0.45) }), shirt = M({ color: "#f3efe6" });
  const shoes = M({ color: "#1d1714", roughness: 0.5 });
  const stoop = age > 60 ? 0.06 : 0;
  // legs / skirt
  if (f && era < 1955) { const sk = mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.86, 14, 1), dark, 0, 0.43, 0); g.add(sk); }
  else { [-0.085, 0.085].forEach(x => { g.add(mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.8, 8), dark, x, 0.42, 0)); }); }
  [-0.085, 0.085].forEach(x => { const s = mesh(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), shoes, x, 0.02, 0.04); s.scale.set(1, 0.7, 1.6); g.add(s); });
  // torso: coat with tails (1900) / lab coat (1955+)
  const torso = new THREE.Group(); torso.position.y = 0.82; torso.rotation.x = stoop; g.add(torso);
  const chest = mesh(new THREE.CylinderGeometry(f ? 0.15 : 0.18, f ? 0.14 : 0.16, 0.5, 12), outfit, 0, 0.27, 0); chest.scale.z = 0.72; torso.add(chest);
  const sh = mesh(new THREE.SphereGeometry(f ? 0.16 : 0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), outfit, 0, 0.5, 0); sh.scale.set(1.0, 0.4, 0.74); torso.add(sh);
  if (!f && era < 1955) { // tailcoat skirt + waistcoat V + tie
    const tail = mesh(new THREE.CylinderGeometry(0.165, 0.2, 0.28, 12, 1, true, Math.PI * 0.35, Math.PI * 1.3), outfit, 0, -0.08, 0); tail.scale.z = 0.75; torso.add(tail);
    const vest = mesh(new THREE.PlaneGeometry(0.12, 0.3), M({ color: "#6a5a44" }), 0, 0.3, 0.13); torso.add(vest);
    torso.add(mesh(new THREE.PlaneGeometry(0.06, 0.12), shirt, 0, 0.41, 0.132));
    torso.add(B(0.025, 0.1, 0.01, M({ color: "#7a1c1c" }), 0, 0.4, 0.136));
  }
  if (f && era < 1955) { torso.add(mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.08, 10), shirt, 0, 0.56, 0)); const bel = B(0.3, 0.04, 0.22, M({ color: "#2a1d16" }), 0, 0.03, 0); torso.add(bel); }
  if (era >= 1955) { torso.add(mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 12, 1, true), outfit, 0, -0.15, 0)); torso.add(mesh(new THREE.PlaneGeometry(0.1, 0.16), shirt, 0, 0.4, 0.135)); if (era >= 2020) torso.add(B(0.05, 0.07, 0.01, M({ color: "#2563a8" }), 0.09, 0.32, 0.135)); }
  // arms (slightly forward, hands visible)
  [-1, 1].forEach(sd => { const arm = new THREE.Group(); arm.position.set(sd * (f ? 0.18 : 0.21), 0.47, 0); arm.rotation.z = sd * 0.08; arm.rotation.x = opts.pose === "desk" ? -0.9 : -0.12; torso.add(arm);
    arm.add(mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.5, 8), outfit, 0, -0.25, 0)); arm.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), skin, 0, -0.52, 0.01)); });
  // neck + head
  const head = new THREE.Group(); head.position.set(0, 0.56, stoop * 0.6); torso.add(head);
  head.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 8), skin, 0, 0.02, 0));
  { // one smooth lathe head (no seam between skull and jaw)
    const prof = [[0.0, 0.0], [0.045, 0.006], [0.072, 0.03], [0.088, 0.07], [0.104, 0.12], [0.11, 0.165], [0.106, 0.21], [0.088, 0.25], [0.056, 0.276], [0.0, 0.284]].map(([r, y]) => new THREE.Vector2(r, y));
    const hd = mesh(new THREE.LatheGeometry(prof, 28), skin, 0, 0.0, 0); hd.scale.set(0.95, 1, 1.0); head.add(hd); }
  [-1, 1].forEach(sd => { const ear = mesh(new THREE.SphereGeometry(0.025, 8, 6), skin, sd * 0.105, 0.15, 0); ear.scale.set(0.5, 1, 0.8); head.add(ear); });
  { const n = mesh(new THREE.ConeGeometry(0.019, 0.045, 8), skin, 0, 0.14, 0.12); n.rotation.x = Math.PI / 2; head.add(n); }
  const eyeM = M({ color: "#1a1414", roughness: 0.3 }), white = M({ color: "#f4f1ea", roughness: 0.4 });
  [-0.038, 0.038].forEach(x => { const w = mesh(new THREE.SphereGeometry(0.018, 10, 8), white, x, 0.165, 0.104); w.scale.z = 0.55; head.add(w); head.add(mesh(new THREE.SphereGeometry(0.0095, 8, 6), eyeM, x, 0.164, 0.113)); });
  [-0.04, 0.04].forEach(x => head.add(B(0.038, 0.009, 0.012, hair, x, 0.193, 0.108)));
  head.add(B(0.04, 0.006, 0.008, M({ color: mix(L.skin, "#6a2a22", 0.45) }), 0, 0.093, 0.108));
  if (age > 55) [-0.05, 0.05].forEach(x => head.add(B(0.022, 0.003, 0.004, M({ color: mix(L.skin, "#5a3a2a", 0.4) }), x, 0.13, 0.108)));
  // hair styles
  if (L.style !== "bald") { const cap = mesh(new THREE.SphereGeometry(0.123, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.17, -0.012); cap.scale.set(0.97, 1.05, 1.06); cap.rotation.x = -0.62; head.add(cap);
    const fringe = mesh(new THREE.SphereGeometry(0.121, 18, 6, 0, Math.PI * 2, 0, Math.PI * 0.2), hair, 0, 0.175, 0); fringe.scale.set(0.97, 1.05, 1.02); head.add(fringe); }
  else { const ring = mesh(new THREE.TorusGeometry(0.1, 0.028, 8, 18, Math.PI * 1.25), hair, 0, 0.14, -0.012); ring.rotation.set(Math.PI / 2, 0, Math.PI * 0.88); head.add(ring); }
  if (L.style === "parted") head.add(B(0.004, 0.01, 0.12, M({ color: mix(L.skin, hairC, 0.3) }), -0.04, 0.29, 0.0));
  if (L.style === "bun") head.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), hair, 0, 0.29, -0.06));
  if (L.style === "long") { const back = mesh(new THREE.CapsuleGeometry(0.1, 0.2, 4, 10), hair, 0, 0.07, -0.06); back.scale.set(1.1, 1, 0.55); head.add(back); }
  const beardM = M({ color: mix(L.hair, "#ece9e4", gray), roughness: 0.95 });
  if (L.beard === "mustache") { const m = mesh(new THREE.CapsuleGeometry(0.009, 0.05, 3, 8), beardM, 0, 0.113, 0.112); m.rotation.z = Math.PI / 2; head.add(m); }
  if (L.beard === "full") { const b = mesh(new THREE.SphereGeometry(0.095, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), beardM, 0, 0.12, 0.02); b.scale.set(1.02, 1.15, 1.05); head.add(b); }
  if (L.glasses) [-0.038, 0.038].forEach(x => head.add(mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 14), MAT.brass, x, 0.165, 0.112)));
  if (!f && era < 1925 && opts.hat) { head.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 14), M({ color: "#141210" }), 0, 0.33, 0)); head.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 18), M({ color: "#141210" }), 0, 0.26, 0)); }
  g.add(aoBlob(0.7, 0.55, 0, 0.02, 0.013, 0.9));
  
  return g;
}

// ---------- painted laboratory for every era ----------
type Pal = { plaster: string[]; floor: string; wains: string; trim: string; board: string; lamp: string; frame: string; wood: string; dark: string; people: string[] };
export const PAL: Record<Era, Pal> = {
  1900: { plaster: ["#4d6f7a", "rgb(96,132,140)", "rgb(58,86,96)"], floor: "boards", wains: "wood", trim: "#d9cdb0", board: "#25402f", lamp: "gas", frame: "#e9e0cc", wood: "#a86c3e", dark: "#4a2a16", people: ["ece", "deniz", "halit"] },
  1955: { plaster: ["#9fc4b6", "rgb(176,210,196)", "rgb(130,170,156)"], floor: "tile", wains: "tile", trim: "#eeeadc", board: "#2f4a3c", lamp: "tube", frame: "#d8d8d0", wood: "#c9b48a", dark: "#5a5e62", people: ["ada", "leo", "rosa"] },
  2020: { plaster: ["#e4e8ed", "rgb(240,243,247)", "rgb(214,220,228)"], floor: "resin", wains: "none", trim: "#f4f6f8", board: "#f4f6f8", lamp: "panel", frame: "#c8cdd4", wood: "#dfe3e8", dark: "#6b737d", people: ["ali", "nora", "deniz"] },
  2041: { plaster: ["#1c2733", "rgb(40,58,76)", "rgb(20,30,42)"], floor: "grid", wains: "none", trim: "#2a3a4a", board: "#0a1a24", lamp: "panel", frame: "#2a3a4a", wood: "#2a3a4a", dark: "#141c24", people: ["ada", "ali", "nora"] },
};
const plasterT = (era: Era, c = PAL[era].plaster) => T["pl" + c[0]] ??= tex(512, 512, (g, w, h, rnd) => { g.fillStyle = c[0]; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, [c[1], c[2]], 160, 20, 90, era >= 2020 ? 0.12 : 0.25); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.04})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [2, 1]);
const floorT = (era: Era) => {
  const k = PAL[era].floor; if (k === "boards") return boards();
  return T["fl" + k] ??= tex(512, 512, (g, w, h, rnd) => {
    if (k === "tile") { const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#d9d2bf" : "#7f989a"; g.fillRect(i * w / n, j * h / n, w / n, h / n); } blotches(g, w, h, rnd, ["rgb(60,60,50)", "rgb(255,255,240)"], 80, 20, 80, 0.12); g.strokeStyle = "rgba(40,40,30,.35)"; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); } }
    if (k === "resin") { g.fillStyle = "#b9c0c9"; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, ["rgb(150,160,172)", "rgb(220,226,232)"], 120, 30, 140, 0.25); g.strokeStyle = "rgba(0,0,0,.08)"; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); } }
    if (k === "grid") { g.fillStyle = "#121c26"; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, ["rgb(30,50,70)", "rgb(10,16,22)"], 60, 40, 160, 0.3); g.strokeStyle = "rgba(127,231,255,.35)"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); } }
  }, [1.6, 1.6]);
};
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16},${(n >> 8) & 255},${n & 255})`; };
/** Two-colour tiles or boards of one chapter's floor. */
const lookFloorT = (look: RoomLook) => T["fl" + look.floor.join()] ??= tex(512, 512, (g, w, h, rnd) => {
  const n = 8, [a, b] = look.floor;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = look.boards ? ((i * 3 + (j >> 2)) % 2 ? a : b) : (i + j) % 2 ? a : b;
    if (look.boards) g.fillRect(j * w / n, i * h / n, w / n + 1, h / n); else g.fillRect(i * w / n, j * h / n, w / n, h / n);
  }
  blotches(g, w, h, rnd, ["rgb(50,34,20)", "rgb(255,244,220)"], 80, 20, 90, 0.12);
  g.fillStyle = "rgba(30,16,6,.45)"; for (let i = 0; i < n; i++) { g.fillRect(0, i * h / n, w, 2); if (!look.boards) g.fillRect(i * w / n, 0, 1, h); }
}, [1.6, 1.6]);
const boardT = (era: Era) => T["bd" + era] ??= tex(512, 280, (g, w0, h0, rnd) => {
  g.scale(0.5, 0.5); const w = w0 * 2, h = h0 * 2;
  const light = era === 2020; g.fillStyle = PAL[era].board; g.fillRect(0, 0, w, h); blotches(g, w, h, rnd, light ? ["rgb(220,226,232)", "rgb(255,255,255)"] : ["rgb(60,90,70)", "rgb(20,40,28)"], 60, 30, 140, 0.3);
  const ink = era === 2020 ? "rgba(37,99,168,.9)" : era === 2041 ? "rgba(127,231,255,.9)" : "rgba(235,240,230,.85)";
  g.strokeStyle = ink; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.moveTo(70, 470); g.lineTo(70, 90); g.moveTo(70, 470); g.lineTo(520, 470); g.stroke();
  g.beginPath(); for (let i = 0; i <= 60; i++) { const x = 80 + i * 7.3, t = i / 60; const y = era >= 1955 ? 280 - 150 * Math.sin(t * 9) * Math.exp(-t * 2) : 460 - 340 * Math.pow(t, 2.2) * Math.exp(-6 * t) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.lineWidth = 3; if (era < 1955) { g.beginPath(); g.moveTo(640, 420); g.lineTo(760, 180); g.lineTo(880, 420); g.closePath(); g.stroke(); }
  else { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(760, 300, 30 + i * 22, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.arc(760, 300, 8, 0, Math.PI * 2); g.fillStyle = ink; g.fill(); }
  g.strokeStyle = ink.replace(".9", ".5").replace(".85", ".5"); g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(300, 200, 20 + i * 14, -0.4, 1.2); g.stroke(); }
});
const screenT = () => T.screen ??= tex(256, 160, (g, w, h) => { g.fillStyle = "#0b1e2c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5ad1ff"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 50; i++) { const x = 10 + i * 4.7, y = 100 - 50 * Math.exp(-((i - 25) ** 2) / 40); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = "rgba(90,209,255,.25)"; for (let i = 0; i < 6; i++) g.fillRect(10 + i * 40, 125, 30, 20 - i * 2); });

export function labPainted(era: Era = 1900, { night = false, look }: { night?: boolean; look?: RoomLook } = {}) {
  const P: Pal = look ? { ...PAL[era], plaster: [look.wall, rgb(look.wallDark), rgb(look.trim)], wains: look.wains, trim: look.trim } : PAL[era]; const g = new THREE.Group(); const anchors: Record<string, THREE.Vector3> = {};
  const W = 8, D = 6, H = 3.2;
  const wood = M({ color: P.wood, roughness: 0.55 }), darkw = M({ color: P.dark, roughness: 0.6 }), brassM = era >= 2020 ? MAT.steel : MAT.brass;
  const fl = mesh(new THREE.PlaneGeometry(W, D), M({ map: look ? lookFloorT(look) : floorT(era), roughness: era >= 2020 ? 0.35 : 0.62 }), 0, 0.006, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false; g.add(fl);
  g.add(B(W + 0.3, 0.3, D + 0.3, M({ color: era >= 2020 ? "#3a424c" : "#2a170c" }), 0, -0.16, 0));
  const wallM = M({ map: plasterT(era, P.plaster), roughness: 0.95 });
  g.add(B(W, H, 0.15, wallM, 0, H / 2, -D / 2)); g.add(B(0.15, H, D, wallM, -W / 2, H / 2, 0));
  if (P.wains !== "none") { const wm = P.wains === "wood" ? M({ map: wainscot(), roughness: 0.6 }) : M({ color: look ? look.wains : "#e9e4d2", roughness: 0.4 });
    g.add(B(W, 0.95, 0.06, wm, 0, 0.475, -D / 2 + 0.1)); const ws = B(D, 0.95, 0.06, wm, -W / 2 + 0.1, 0.475, 0); ws.rotation.y = Math.PI / 2; g.add(ws);
    g.add(B(W, 0.06, 0.12, darkw, 0, 0.98, -D / 2 + 0.12)); g.add(B(0.12, 0.06, D, darkw, -W / 2 + 0.12, 0.98, 0)); }
  else { g.add(B(W, 0.1, 0.04, M({ color: P.trim }), 0, 0.05, -D / 2 + 0.09)); g.add(B(0.04, 0.1, D, M({ color: P.trim }), -W / 2 + 0.09, 0.05, 0)); }
  g.add(B(W, 0.12, 0.16, M({ color: P.trim }), 0, H - 0.06, -D / 2 + 0.1)); g.add(B(0.16, 0.12, D, M({ color: P.trim }), -W / 2 + 0.1, H - 0.06, 0));
  // windows
  const glassCol = night ? "#1c2c48" : era === 2041 ? "#9fe6ff" : "#f6e7c4";
  [0.6, 2.7].forEach(x => {
    g.add(mesh(new THREE.PlaneGeometry(1.15, 1.75), new THREE.MeshBasicMaterial({ color: glassCol }), x, 2.0, -D / 2 + 0.08));
    if (night) for (let k = 0; k < 4; k++) g.add(mesh(new THREE.CircleGeometry(0.012, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), x - 0.45 + ((k * 37) % 9) / 10, 2.4 + ((k * 13) % 5) / 10, -D / 2 + 0.085));
    g.add(B(1.3, 0.1, 0.14, M({ color: P.frame }), x, 1.1, -D / 2 + 0.14)); g.add(B(1.3, 0.08, 0.1, M({ color: P.frame }), x, 2.9, -D / 2 + 0.12));
    const mull = era < 1955 ? [-0.6, 0, 0.6] : [-0.6, 0.6]; mull.forEach(dx => g.add(B(0.05, 1.8, 0.08, M({ color: P.frame }), x + dx, 2.0, -D / 2 + 0.12)));
    (era < 1955 ? [1.55, 2.0, 2.45] : [2.0]).forEach(y => g.add(B(1.2, 0.04, 0.07, M({ color: P.frame }), x, y, -D / 2 + 0.12)));
    if (!night) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.2), new THREE.MeshBasicMaterial({ map: shaft(), transparent: true, opacity: era >= 2020 ? 0.5 : 1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); sh.position.set(x + 0.55, 1.35, -D / 2 + 1.2); sh.rotation.set(-0.95, 0, 0.25); sh.renderOrder = 3; g.add(sh); }
  });
  // board
  g.add(B(0.06, 1.3, 2.4, era === 2020 ? M({ color: "#c8cdd4" }) : darkw, -W / 2 + 0.12, 1.95, -0.4));
  const bf = mesh(new THREE.PlaneGeometry(2.25, 1.15), M({ map: boardT(era), roughness: era === 2020 ? 0.3 : 0.95, emissive: era === 2041 ? "#0a2a36" : "#000000" }), -W / 2 + 0.16, 1.95, -0.4); bf.rotation.y = Math.PI / 2; g.add(bf);
  g.add(B(0.12, 0.04, 2.3, era === 2020 ? M({ color: "#c8cdd4" }) : darkw, -W / 2 + 0.2, 1.3, -0.4));
  // lamps
  const lampGlow = era === 2041 ? "#7fe7ff" : era >= 1955 ? "#f4fbff" : "#ffd89a";
  if (look && look.lamp !== "tube" && look.lamp !== "panel") (look.lamp === "bulb" ? [0.3] : [-1.2, 1.8]).forEach(x => { const l = ceilingLamp(look.lamp, look.glow); l.position.set(x, H - 0.05, 0.3); g.add(l); });
  else if (P.lamp === "gas") [-1.2, 1.8].forEach(x => { g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.8, 6), brassM, x, H - 0.4, 0.3)); g.add(mesh(new THREE.ConeGeometry(0.22, 0.16, 16, 1, true), M({ color: "#2f4a3a", side: THREE.DoubleSide }), x, H - 0.85, 0.3)); g.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: lampGlow }), x, H - 0.92, 0.3)); });
  else [-1.2, 1.8].forEach(x => { g.add(B(P.lamp === "tube" ? 1.4 : 1.1, 0.06, P.lamp === "tube" ? 0.18 : 0.6, M({ color: "#d8dde2" }), x, H - 0.3, 0.3)); g.add(B(P.lamp === "tube" ? 1.3 : 1.0, 0.02, P.lamp === "tube" ? 0.08 : 0.5, new THREE.MeshBasicMaterial({ color: lampGlow }), x, H - 0.34, 0.3)); });
  // shelving: bookcase (1900) / binders (1955+) / cabinet with screens (2041)
  const bc = new THREE.Group(); bc.position.set(-2.55, 0, -D / 2 + 0.32); g.add(bc);
  bc.add(B(1.7, 2.35, 0.05, darkw, 0, 1.18, -0.2)); [-0.85, 0.85].forEach(x => bc.add(B(0.07, 2.4, 0.44, wood, x, 1.2, 0))); for (let t = 0; t < 5; t++) bc.add(B(1.7, 0.05, 0.44, wood, 0, 0.12 + t * 0.55, 0)); bc.add(B(1.82, 0.1, 0.48, wood, 0, 2.42, 0));
  const bookCols = era < 1955 ? ["#7a2a26", "#2a4472", "#b8913e", "#2d5b33", "#5a3216", "#3a3a5a", "#8a6a44"] : era < 2041 ? ["#2563a8", "#c9a24a", "#9b2c2c", "#2d5b33", "#5b6470", "#e2b866", "#1f4e79"] : ["#7fe7ff", "#2a3a4a", "#3a5a7a", "#5ad1ff", "#2a3a4a", "#1c2733", "#7fe7ff"];
  for (let t = 0; t < 4; t++) { let x = -0.78; let k = 0; while (x < 0.76) { const w = (era < 1955 ? 0.06 : 0.09) + ((k * 7 + t * 5) % 4) * 0.015, hh = (era < 1955 ? 0.3 : 0.34) + ((k * 13 + t) % 5) * (era < 1955 ? 0.035 : 0.01); if ((k + t) % 9 === 4) { const j = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12), M({ color: ["#c8e6d0", "#e8d8b0", "#d0e0f0"][k % 3], transparent: true, opacity: 0.6, roughness: 0.15 }), x + 0.07, 0.25 + t * 0.55, 0.04); bc.add(j); x += 0.17; } else { const b = B(w, hh, 0.3, M({ color: bookCols[(k * 3 + t) % 7], roughness: 0.75 }), x + w / 2, 0.15 + t * 0.55 + hh / 2, 0.02); if (k % 11 === 7) b.rotation.z = 0.18; bc.add(b); x += w + 0.008; } k++; } }
  g.add(aoBlob(2.2, 0.9, -2.55, -D / 2 + 0.45));
  const bench = (x: V, z: V, w: V, d: V) => { g.add(B(w, 0.07, d, era >= 1955 ? M({ color: era >= 2020 ? "#2a2f36" : "#3a3f44", roughness: 0.4 }) : wood, x, 0.8, z)); g.add(B(w - 0.1, 0.5, d - 0.1, darkw, x, 0.42, z)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(B(0.08, 0.8, 0.08, darkw, x + a * (w / 2 - 0.06), 0.4, z + b * (d / 2 - 0.06)))); g.add(aoBlob(w + 0.8, d + 0.7, x, z)); };
  const put = (o: THREE.Object3D, x: V, y: V, z: V, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } }); g.add(o); return o; };
  bench(-0.6, -1.85, 2.8, 1.0);
  const monitor = (x: V, y: V, z: V, ry = 0) => { const m = new THREE.Group(); m.add(B(0.5, 0.32, 0.03, MAT.black, 0, 0.26, 0)); const sc = mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ map: screenT() }), 0, 0.26, 0.017); m.add(sc); m.add(B(0.05, 0.12, 0.05, MAT.black, 0, 0.06, -0.02)); m.add(B(0.22, 0.015, 0.15, MAT.black, 0, 0.0075, -0.02)); put(m, x, y, z, ry); };
  if (era < 1955) { put(device("prizma"), -1.2, 0.84, -1.85); put(device("galvanometre"), 0.4, 0.84, -2.0, -0.4); }
  else if (era < 2020) { put(device("osiloskop"), -1.3, 0.84, -1.95); put(device("kalorimetre"), 0.45, 0.84, -2.0); }
  else { monitor(-1.3, 0.835, -2.05); monitor(-0.6, 0.835, -2.05); put(device("osiloskop"), 0.5, 0.84, -1.95); }
  const glassM = M({ color: "#e8f6ff", transparent: true, opacity: 0.45, roughness: 0.06 });
  ([[-0.2, "#c0e8c8"], [-0.02, "#f0d8a0"], [0.12, "#ffffff"]] as [number, string][]).forEach(([x, c], i) => { g.add(mesh(new THREE.ConeGeometry(0.07, 0.18, 14), glassM, x, 0.93, -1.6 + i * 0.05)); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), glassM, x, 1.06, -1.6 + i * 0.05)); g.add(mesh(new THREE.ConeGeometry(0.055, 0.1, 14), M({ color: c, transparent: true, opacity: 0.8 }), x, 0.89, -1.6 + i * 0.05)); });
  g.add(B(0.42, 0.01, 0.3, MAT.paper, 0.9, 0.84, -1.55)).rotation.y = 0.2;
  // era centerpiece on the right: big apparatus
  if (era < 1955 && !(look && look.year >= 1915)) { const rg = mesh(new THREE.PlaneGeometry(3.0, 2.2), M({ map: rug(), roughness: 1 }), 1.8, 0.012, 1.55); rg.rotation.x = -Math.PI / 2; rg.castShadow = false; g.add(rg); }
  if (era === 1955) { g.add(B(0.9, 2.0, 0.7, M({ color: "#5a6066", metalness: 0.4, roughness: 0.45 }), 3.4, 1.0, -2.5)); [0.4, 0.8, 1.2].forEach(y => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), MAT.black, 3.2, y + 0.6, -2.14))); g.add(aoBlob(1.3, 1.1, 3.4, -2.5)); }
  if (era >= 2020) { g.add(B(2.4, 0.85, 1.2, M({ color: era === 2041 ? "#1a2633" : "#2a2f36", roughness: 0.35 }), 2.3, 0.43, -1.7)); g.add(aoBlob(3.0, 1.8, 2.3, -1.7)); const beam = B(1.8, 0.015, 0.015, new THREE.MeshBasicMaterial({ color: era === 2041 ? "#7fe7ff" : "#ff3a5a" }), 2.3, 0.95, -1.7); g.add(beam); [1.6, 3.0].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14), MAT.steel, x, 0.96, -1.7))); }
  bench(1.9, 1.35, 1.8, 0.9); g.add(B(0.55, 0.01, 0.4, MAT.paper, 1.7, 0.845, 1.3));
  if (era >= 2020) monitor(2.3, 0.835, 1.15, -0.3); else g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), M({ color: "#1a1a24" }), 2.4, 0.88, 1.2));
  put(device("mikroskop"), era >= 2020 ? 1.4 : 2.5, 0.84, 1.5, -0.6);
  const chair = new THREE.Group(); chair.add(B(0.45, 0.05, 0.45, era >= 1955 ? M({ color: "#2a2f36" }) : wood, 0, 0.46, 0)); chair.add(B(0.45, 0.5, 0.05, era >= 1955 ? M({ color: "#2a2f36" }) : wood, 0, 0.72, 0.21)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => chair.add(B(0.04, 0.46, 0.04, darkw, a * 0.2, 0.23, b * 0.2))); put(chair, 1.9, 0, 2.15);
  if (era < 1955) { put(device("bobin"), -2.7, 0, 1.4); put(device("pompa"), -3.1, 0, -0.9); } else if (era < 2020) { put(device("pompa"), -2.7, 0, 1.4); put(device("terazi"), -3.1, 0, -0.9); } else { g.add(B(0.6, 1.8, 0.6, M({ color: "#e8ecf0", roughness: 0.3 }), -3.1, 0.9, -0.9)); g.add(B(0.02, 0.8, 0.02, MAT.steel, -2.79, 1.2, -0.75)); put(device("pompa"), -2.7, 0, 1.4); }
  g.add(aoBlob(0.9, 0.9, -2.7, 1.4)); g.add(aoBlob(0.9, 0.8, -3.1, -0.9));
  g.add(mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14), M({ color: era >= 2020 ? "#e8ecf0" : "#9a4e2a" }), 3.5, 0.17, era >= 2020 ? 2.4 : -2.5)); [0, 1, 2, 3, 4].forEach(i => { const l = mesh(new THREE.SphereGeometry(0.2, 10, 8), M({ color: ["#3d6a3a", "#4d7a42", "#35603a"][i % 3] }), 3.5 + Math.cos(i * 1.3) * 0.14, 0.55 + i * 0.07, (era >= 2020 ? 2.4 : -2.5) + Math.sin(i * 1.3) * 0.14); l.scale.y = 1.25; g.add(l); });
  const clock = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), brassM, -1.6, 2.6, -D / 2 + 0.12); clock.rotation.x = Math.PI / 2; g.add(clock); g.add(mesh(new THREE.CircleGeometry(0.17, 24), M({ color: "#f4efe4" }), -1.6, 2.6, -D / 2 + 0.15)); g.add(B(0.01, 0.12, 0.01, MAT.black, -1.6, 2.64, -D / 2 + 0.16)); const hnd = B(0.01, 0.09, 0.01, MAT.black, -1.57, 2.58, -D / 2 + 0.16); hnd.rotation.z = 2.2; g.add(hnd);
  if (!look) g.add(B(0.62, 0.48, 0.04, brassM, -0.6, 2.25, -D / 2 + 0.1)); if (!look) g.add(mesh(new THREE.PlaneGeometry(0.54, 0.4), M({ map: boardT(era) }), -0.6, 2.25, -D / 2 + 0.125));
  if (look ? look.year < 1922 : era < 2020) { [[3.0, 2.4], [3.4, 2.1]].forEach(([x, z], i) => { const c = B(0.55, 0.45, 0.45, M({ color: "#9a7448" }), x, 0.225 + i * 0.45, z); c.rotation.y = 0.2 * i; g.add(c); }); g.add(aoBlob(1.2, 1.0, 3.2, 2.25)); }
  const [a, b, c] = P.people;
  const coat = look?.coat ?? undefined;
  put(person2(a, { era, coat, pose: "desk" }), -0.6, 0, -1.05, Math.PI);
  put(person2(b, { era, coat, pose: "desk" }), 1.9, 0, 2.0, Math.PI * 1.0);
  put(person2(c, { era, coat }), -2.0, 0, 0.6, Math.PI * 0.55);
  Object.assign(anchors, { bench: new THREE.Vector3(-0.6, 1.25, -1.85), desk: new THREE.Vector3(1.9, 1.25, 1.35), [a]: new THREE.Vector3(-0.6, 1.8, -1.05), [b]: new THREE.Vector3(1.9, 1.8, 2.0), [c]: new THREE.Vector3(-2.0, 1.8, 0.6) });
  g.userData.anchors = anchors;
  return g;
}

export function lights2(scene: THREE.Scene, { night = false, era = 1900 as Era, look }: { night?: boolean; era?: Era; look?: RoomLook } = {}) {
  const warm = era < 1955;
  scene.add(new THREE.HemisphereLight(night ? "#6f86b0" : warm ? "#ffe9c8" : "#eef4ff", "#5a3a22", night ? 0.22 : look ? look.daylight * 0.28 : 0.9));
  const sun = new THREE.DirectionalLight(night ? "#8fa8ff" : look ? look.sun : warm ? "#ffd9a0" : "#fff6e8", night ? 0.18 : (look?.daylight ?? 3.2)); sun.position.set(2.2, 6, -8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(night ? "#5a6a90" : "#b8c8ff", night ? 0.12 : 0.55); fill.position.set(8, 6, 8); scene.add(fill);
  const lampC = look ? look.glow : era === 2041 ? "#7fe7ff" : warm ? "#ffbf6e" : "#f2f8ff";
  (look?.lamp === "bulb" ? [0.3] : [-1.2, 1.8]).forEach(x => { const p = new THREE.PointLight(lampC, night ? 14 : look?.lamp === "gas" ? 5 : look?.lamp === "globe" ? 4.5 : 2.5, 7, 1.5); p.position.set(x, 2.3, 0.3); scene.add(p); });
}
