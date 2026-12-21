// ScienceManager1900 · Grafik v4 · institute facade for the live 3D layer.
// Typed port of facade() in the v4 design kit (world/world.js), the model the
// pre-rendered gr_fac1..4 pictures were drawn from, so the live scene and its
// fallback picture show the same building.
import * as THREE from "three";
import { person2 } from "./worldPainted";

type Level = 1 | 2 | 3 | 4;
type Vec = [number, number, number];

const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
}
const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, cast = true) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, cast);

/** Brick bond drawn on a canvas; plain brick colour where there is no DOM (unit tests). */
function brickMaterial(tint?: string) {
  if (typeof document === "undefined") return M({ color: tint ?? "#7a3a24", roughness: 0.9 });
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (!g) return M({ color: tint ?? "#7a3a24", roughness: 0.9 });
  g.fillStyle = "#7a3a24";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(30,10,5,.35)";
  for (let y = 0; y < 256; y += 16) {
    g.fillRect(0, y, 256, 2);
    for (let x = (y / 16) % 2 ? 0 : 16; x < 256; x += 32) g.fillRect(x, y, 2, 16);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  return M({ map, roughness: 0.9, ...(tint ? { color: tint } : {}) });
}

const MAT = {
  ground: () => M({ color: "#2a2e34", roughness: 1 }),
  walk: () => M({ color: "#4a4e54" }),
  black: () => M({ color: "#1e2226", metalness: 0.3, roughness: 0.5 }),
  walnut: () => M({ color: "#6a4226", roughness: 0.6 }),
  stone: () => M({ color: "#a88a6a" }),
  sill: () => M({ color: "#d9cdb0" }),
  brass: () => M({ color: "#c9a24a", metalness: 0.7, roughness: 0.3 }),
  lit: () => M({ color: "#ffd27a", emissive: "#ffb040", emissiveIntensity: 1.4 }),
  dark: () => M({ color: "#1a2230", roughness: 0.3 }),
};

/** Street lamp with its warm light, at x on the pavement. */
function streetLamp(g: THREE.Group, x: number, shadow: boolean) {
  g.add(box(0.1, 3.2, 0.1, MAT.black(), x, 1.6, 3.9));
  g.add(mesh(new THREE.SphereGeometry(0.18, 16, 10), new THREE.MeshBasicMaterial({ color: "#ffe0a0" }), x, 3.3, 3.9, false));
  const light = new THREE.PointLight("#ffc477", 18, 10, 1.6);
  light.position.set(x, 3.2, 4.0);
  light.castShadow = shadow;
  g.add(light);
}

function ground(g: THREE.Group) {
  const plane = mesh(new THREE.PlaneGeometry(40, 30), MAT.ground(), 0, 0, 4, false);
  plane.rotation.x = -Math.PI / 2;
  g.add(plane);
  g.add(box(14, 0.15, 2.2, MAT.walk(), 0, 0.07, 3.2));
}

/** Stage 1: a rented ground-floor room in a row of houses. */
function rentedRoom(g: THREE.Group) {
  g.add(box(14, 5, 4, M({ color: "#5a4a40", roughness: 0.9 }), 0, 2.5, 0));
  const dark = MAT.dark();
  for (let c = 0; c < 9; c++)
    for (let r = 0; r < 2; r++) g.add(box(0.6, 1.0, 0.05, dark, -6 + c * 1.5, 1.4 + r * 2, 2.02, false));
  g.add(box(1.6, 1.3, 0.06, M({ color: "#ffd27a", emissive: "#ffb040", emissiveIntensity: 1.5 }), 0, 1.4, 2.03, false));
  g.add(box(1.8, 0.35, 0.1, MAT.brass(), 0, 2.4, 2.06));
  streetLamp(g, -2.8, false);
  return { door: [0, 2.6, 2.1] as Vec };
}

/** Main hall with pediment; floors = 2 at stage 2, 3 from stage 3. */
function mainHall(g: THREE.Group, level: Level, brick: THREE.Material) {
  const floors = level === 2 ? 2 : 3;
  const bh = floors * 1.9 + 0.9;
  g.add(box(6, bh, 4, brick, 0, bh / 2, 0));
  const stone = MAT.stone();
  g.add(box(6.4, 0.3, 4.3, stone, 0, bh + 0.05, 0));
  const tri = new THREE.Shape();
  tri.moveTo(-3.2, 0);
  tri.lineTo(3.2, 0);
  tri.lineTo(0, 1.3);
  tri.lineTo(-3.2, 0);
  g.add(mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.3, bevelEnabled: false }), stone, 0, bh + 0.2, 1.85));
  const lit = MAT.lit(), dark = MAT.dark(), sill = MAT.sill();
  for (let r = 0; r < floors; r++)
    for (let c = 0; c < 5; c++) {
      if (r === 0 && c === 2) continue; // the door
      g.add(box(0.6, 1.1, 0.05, (r * 5 + c) % 3 !== 0 ? lit : dark, -2.2 + c * 1.1, 1.4 + r * 1.9, 2.02, false));
      g.add(box(0.7, 0.08, 0.12, sill, -2.2 + c * 1.1, 0.83 + r * 1.9, 2.05));
    }
  g.add(box(1.0, 1.8, 0.1, M({ color: "#3a2416" }), 0, 0.9, 2.02));
  g.add(box(1.1, 0.3, 0.12, MAT.brass(), 0, 2.05, 2.06));
  if (level >= 4) g.add(box(2.4, 0.45, 0.1, MAT.brass(), 0, bh - 0.4, 2.06));
}

/** Two-floor wing at x with three windows per floor. */
function wing(g: THREE.Group, brick: THREE.Material, x: number, phase: number) {
  g.add(box(4, 4.6, 3.6, brick, x, 2.3, 0.2));
  const lit = MAT.lit(), dark = MAT.dark();
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++)
      g.add(box(0.55, 1.0, 0.05, (r + c + phase) % 2 ? lit : dark, x - 1.1 + c * 1.1, 1.3 + r * 1.9, 2.02, false));
}

/** Stage 3: the east wing is still a shell behind scaffolding. */
function scaffold(g: THREE.Group) {
  const wood = M({ color: "#9a7a4a", roughness: 0.8 });
  for (let x = 0; x < 4; x++) g.add(box(0.08, 5.5, 0.08, wood, 3.6 + x * 1.1, 2.75, 2.0));
  for (let y = 0; y < 4; y++) g.add(box(3.5, 0.08, 0.6, wood, 5.25, 1.2 + y * 1.4, 2.0));
  g.add(box(3.4, 2.6, 3.4, brickMaterial("#c0a090"), 5.2, 1.3, 0.2));
}

/** Stage 4: observatory dome on the east wing and two trees. */
function grounds(g: THREE.Group) {
  g.add(mesh(new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: "#7a9aa8", metalness: 0.6, roughness: 0.35 }), 5, 4.6, 0.2));
  const trunk = MAT.walnut(), leaves = M({ color: "#3a6a3a", roughness: 0.9 });
  for (const x of [-8.5, 8.5]) {
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.2, 8), trunk, x, 0.6, 3.2));
    g.add(mesh(new THREE.SphereGeometry(0.8, 14, 10), leaves, x, 1.6, 3.2));
  }
}

/** The institute seen from the street: one building per growth stage (gr_fac1..4). */
export function buildFacade(level: Level): THREE.Group {
  const g = new THREE.Group();
  ground(g);
  if (level === 1) {
    g.userData.anchors = toVectors(rentedRoom(g));
  } else {
    const brick = brickMaterial();
    mainHall(g, level, brick);
    if (level >= 3) wing(g, brick, -5, 0);
    if (level === 3) scaffold(g);
    if (level >= 4) {
      wing(g, brick, 5, 1);
      grounds(g);
    }
    streetLamp(g, -2.8, true);
    // The passer-by draws canvas textures; unit tests have no DOM. They stand on the pavement,
    // inside the building's frame, so leaving them out does not change the camera fit.
    if (typeof document !== "undefined") {
      const passer = person2("halit");
      passer.position.set(-1.8, 0, 4.2);
      passer.rotation.y = 0.6;
      g.add(passer);
    }
    g.userData.anchors = toVectors({ door: [0, 2.5, 2.1], wing: [5.2, 3.2, 0.2], west: [-5, 4.8, 0.2] });
  }
  g.userData.exterior = true;
  return g;
}

const toVectors = (anchors: Record<string, Vec>) =>
  Object.fromEntries(Object.entries(anchors).map(([k, v]) => [k, new THREE.Vector3(...v)]));
