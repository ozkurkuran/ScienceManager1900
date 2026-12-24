// ScienceManager1900 · 3D lab layout plan, built from the game's own grid.
// The camera is a true 2:1 isometric, so one tile lands exactly on the SVG overlay's diamond
// (see `geometry` in ../art): taps, zones, pins and crew bubbles need no second coordinate system.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { State } from "../art";
import type { V4Era } from "./assets";
import { V4_DEVICES } from "./assets";
import { device, ERA } from "./worldKit";
import { LOOKS2, person2 } from "./worldPainted";
import { trophyShelf, wallPiece } from "./worldPeriod";
import type { RoomLook } from "../../../components/roomLook";
import type { ChapterGoal } from "../../../../../../packages/engine";

export type PlanModel = {
  n: number;
  era: V4Era;
  devices: { model: number; x: number; y: number; state: State }[];
  people: { id: number; x: number; y: number; dx: number }[];
  desks: { x: number; y: number }[];
  /** Furniture of the running chapter. */
  look?: RoomLook;
  trophies?: readonly ChapterGoal[];
};

/** Scene units per art unit: a 1×1 tile is 32 art units wide on screen. */
const UNIT = Math.SQRT2 / 32;

const cache = new Map<string, THREE.MeshStandardMaterial>();
function paint(color: string, metalness = 0, roughness = 0.75) {
  const key = color + metalness + roughness;
  let m = cache.get(key);
  if (!m) cache.set(key, (m = new THREE.MeshStandardMaterial({ color, metalness, roughness })));
  return m;
}

function add(g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const rod = (g: THREE.Object3D, r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  add(g, new THREE.CylinderGeometry(r, r, h, 16), m, x, y, z);

/** Silhouettes for the instruments the shared kit only draws as a plain cylinder. */
function instrument(kind: string): THREE.Group {
  const brass = paint("#c9a24a", 0.85, 0.3),
    black = paint("#1e2226", 0.3, 0.5),
    wood = paint("#6a4226"),
    paper = paint("#f4efe4"),
    steel = paint("#8a9096", 0.7, 0.4);
  const g = new THREE.Group();
  if (kind === "mikroskop") {
    box(g, 0.34, 0.06, 0.3, black, 0, 0.03, 0);
    box(g, 0.07, 0.34, 0.07, black, -0.1, 0.22, 0);
    box(g, 0.24, 0.04, 0.2, steel, 0.03, 0.2, 0);
    rod(g, 0.055, 0.3, brass, 0.02, 0.4, 0).rotation.z = -0.45;
  } else if (kind === "elektrometre") {
    box(g, 0.36, 0.08, 0.36, wood, 0, 0.04, 0);
    rod(g, 0.15, 0.3, brass, 0, 0.23, 0);
    add(g, new THREE.TorusGeometry(0.15, 0.015, 8, 24), black, 0, 0.38, 0).rotation.x = Math.PI / 2;
    rod(g, 0.02, 0.26, steel, 0, 0.5, 0);
    add(g, new THREE.SphereGeometry(0.05, 14, 10), brass, 0, 0.65, 0);
  } else if (kind === "volta") {
    for (let i = 0; i < 9; i++) rod(g, 0.12, 0.035, i % 2 ? steel : paint("#c8783c", 0.8, 0.35), 0, 0.04 + i * 0.045, 0);
    for (const a of [0, 1, 2]) rod(g, 0.015, 0.5, wood, 0.15 * Math.cos(a * 2.1), 0.25, 0.15 * Math.sin(a * 2.1));
    rod(g, 0.18, 0.03, wood, 0, 0.5, 0);
  } else if (kind === "wheatstone") {
    box(g, 0.62, 0.08, 0.4, wood, 0, 0.04, 0);
    rod(g, 0.008, 0.52, brass, 0, 0.12, 0.1).rotation.z = Math.PI / 2;
    for (const x of [-0.24, -0.08, 0.08, 0.24]) rod(g, 0.035, 0.08, brass, x, 0.12, -0.08);
  } else if (kind === "galvanometre") {
    box(g, 0.4, 0.08, 0.34, wood, 0, 0.04, 0);
    add(g, new THREE.TorusGeometry(0.19, 0.03, 10, 30), brass, 0, 0.31, 0);
    rod(g, 0.16, 0.04, paper, 0, 0.31, -0.02).rotation.x = Math.PI / 2;
    box(g, 0.02, 0.2, 0.01, black, 0.03, 0.34, 0.02).rotation.z = -0.5;
  } else if (kind === "terazi") {
    box(g, 0.56, 0.06, 0.26, wood, 0, 0.03, 0);
    rod(g, 0.022, 0.46, brass, 0, 0.29, 0);
    box(g, 0.52, 0.025, 0.025, brass, 0, 0.52, 0);
    for (const x of [-0.24, 0.24]) {
      rod(g, 0.006, 0.24, steel, x, 0.4, 0);
      rod(g, 0.1, 0.02, brass, x, 0.27, 0);
    }
  } else if (kind === "kalorimetre") {
    rod(g, 0.18, 0.34, paint("#c8783c", 0.8, 0.35), 0, 0.17, 0);
    rod(g, 0.19, 0.04, wood, 0, 0.36, 0);
    rod(g, 0.012, 0.3, paper, 0.06, 0.52, 0);
    add(g, new THREE.SphereGeometry(0.02, 8, 6), paint("#c0392b"), 0.06, 0.38, 0);
  } else return device(kind);
  return g;
}

/** Every mesh of one build has its own geometry; materials and textures are shared and cached. */
export function disposeGeometry(root: THREE.Object3D) {
  root.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
}

export function buildPlan(m: PlanModel): THREE.Group {
  const L = m.look,
    E = L
      ? { ...ERA[m.era], wall: L.wall, wains: L.wains === "wood" ? ERA[1900].wains : L.wains === "none" ? L.trim : L.wains }
      : ERA[m.era],
    n = m.n,
    g = new THREE.Group(),
    mid = (n - 1) / 2,
    wall = paint(E.wall),
    wains = paint(E.wains),
    wood = paint(E.wood),
    dark = paint(E.dark);
  box(g, n + 0.3, 0.24, n + 0.3, dark, mid - 0.15, -0.13, mid - 0.15).castShadow = false;
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++) box(g, 0.97, 0.02, 0.97, L ? paint(L.floor[(x + y) % 2]) : (x + y) % 2 ? wood : wains, x, -0.005, y);
  // Two back walls, 3.2 units high (64 art units, like the pixel room).
  box(g, n + 0.15, 3.2, 0.15, wall, mid - 0.075, 1.6, -0.575);
  box(g, 0.15, 3.2, n, wall, -0.575, 1.6, mid);
  box(g, n, 0.9, 0.04, wains, mid, 0.45, -0.48);
  box(g, 0.04, 0.9, n, wains, -0.48, 0.45, mid);
  // Window on one wall, board on the other.
  box(g, n * 0.42, 1.15, 0.04, paint("#f0d9a0", 0, 0.4), n * 0.56, 2.05, -0.48);
  for (const k of [-0.14, 0, 0.14]) box(g, 0.05, 1.15, 0.06, dark, n * (0.56 + k), 2.05, -0.47);
  box(g, 0.05, 1.05, n * 0.44, dark, -0.48, 2.05, n * 0.44);
  box(g, 0.06, 0.9, n * 0.4, paint("#25402f"), -0.47, 2.05, n * 0.44);

  if (L) {
    const piece = wallPiece(L);
    piece.position.set(-0.49, 1.95, n - 0.95);
    piece.rotation.y = Math.PI / 2;
    piece.scale.setScalar(0.85);
    const shelf = trophyShelf(m.trophies ?? [], Math.min(1.7, n * 0.33));
    shelf.position.set(n * 0.12 + 0.02, 1.95, -0.49);
    shelf.scale.setScalar(1.15);
    g.add(piece, shelf);
    // Gas brackets and later wall lights hang between the window and the corner.
    const light = L.lamp === "gas" || L.lamp === "bulb" || L.lamp === "globe";
    for (const z of light ? [0.3, n * 0.68] : []) {
      rod(g, 0.02, 0.3, paint("#c9a24a", 0.85, 0.3), -0.35, 2.78, z).rotation.z = Math.PI / 2;
      add(g, new THREE.SphereGeometry(L.lamp === "globe" ? 0.16 : 0.1, 14, 10), new THREE.MeshBasicMaterial({ color: L.glow }), -0.18, 2.84, z);
    }
    if (!light) box(g, n * 0.7, 0.07, 0.12, new THREE.MeshBasicMaterial({ color: L.glow }), mid, 3.0, -0.42);
  }

  for (const d of m.devices) {
    const at = new THREE.Group();
    at.position.set(d.x, 0, d.y);
    box(at, 0.74, 0.06, 0.74, wood, 0, 0.37, 0);
    for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) box(at, 0.07, 0.34, 0.07, dark, x, 0.17, z);
    const tool = instrument(V4_DEVICES[d.model % V4_DEVICES.length]);
    tool.position.y = 0.4;
    tool.rotation.y = Math.PI / 8;
    tool.scale.setScalar(1.1);
    at.add(tool);
    if (d.state !== "bosta") {
      const color = d.state === "ariza" ? "#e0522a" : d.state === "calisiyor" ? "#5fd38d" : "#e2b866";
      add(at, new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color }), 0.28, 0.47, 0.28);
    }
    if (d.state === "ariza")
      for (let i = 0; i < 3; i++)
        add(at, new THREE.SphereGeometry(0.09 + i * 0.03, 10, 8), paint("#8d8d8d", 0, 1), -0.1 + i * 0.09, 1 + i * 0.22, 0);
    g.add(at);
  }
  for (const d of m.desks) {
    box(g, 0.8, 0.05, 0.5, wood, d.x, 0.42, d.y);
    for (const x of [-0.34, 0.34]) box(g, 0.05, 0.4, 0.42, dark, d.x + x, 0.2, d.y);
    box(g, 0.24, 0.015, 0.18, paint("#f4efe4"), d.x, 0.455, d.y);
  }
  const looks = Object.keys(LOOKS2);
  for (const p of m.people) {
    const who = person2(looks[p.id % looks.length], { era: m.era, coat: L?.coat ?? undefined });
    // `dx` is the overlay's sideways offset in art units; screen-right is (+x, −z).
    const side = (p.dx * UNIT) / Math.SQRT2;
    who.position.set(p.x + side + 0.1, 0, p.y - side + 0.1);
    who.rotation.y = Math.PI / 4;
    who.scale.setScalar(0.74);
    g.add(who);
  }
  return g;
}

export function createPlanView(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight("#dfe9ff", "#3a2618", 0.7));
  const sun = new THREE.DirectionalLight("#fff0d6", 1.8);
  sun.position.set(6, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -8;
  sun.shadow.camera.right = sun.shadow.camera.top = 8;
  scene.add(sun, sun.target);
  const camera = new THREE.OrthographicCamera();
  let room: THREE.Group | undefined;

  return {
    /** `width`/`height` are art units, `scale` is CSS pixels per art unit. */
    draw(model: PlanModel, width: number, height: number, scale: number) {
      if (room) {
        scene.remove(room);
        disposeGeometry(room);
      }
      room = buildPlan(model);
      scene.add(room);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width * scale, height * scale, false);
      camera.left = (-width * UNIT) / 2;
      camera.right = (width * UNIT) / 2;
      camera.top = (height * UNIT) / 2;
      camera.bottom = (-height * UNIT) / 2;
      // Floor point that must sit in the middle of the art box (tile centres match `geometry`).
      const c = model.n / 2 - 2.25;
      // 30° elevation, 45° azimuth: screen diamonds come out exactly 2:1.
      const back = 30;
      camera.position.set(c + back * Math.sqrt(3 / 8), back / 2, c + back * Math.sqrt(3 / 8));
      camera.lookAt(c, 0, c);
      camera.updateProjectionMatrix();
      sun.target.position.set(model.n / 2, 0, model.n / 2);
      renderer.render(scene, camera);
    },
    dispose() {
      if (room) disposeGeometry(room);
      environment.dispose();
      renderer.dispose();
    },
  };
}
