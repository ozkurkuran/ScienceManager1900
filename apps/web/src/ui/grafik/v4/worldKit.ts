// ScienceManager1900 · Grafik v4 · 3D world kit (TypeScript port of world/world.js)
// Builds rooms ("sets"), devices, characters, facades and cutaways using Three.js primitives.
// Includes the localToWorld() fix for cutaway anchor projection (PROMPT-v4 section 3.3).
import * as THREE from "three";
import type { V4Era } from "./assets";
import { labPainted, lights2, person2 } from "./worldPainted";
import { buildFacade } from "./worldFacade";
import { furnish } from "./worldPeriod";
import type { RoomLook } from "../../../components/roomLook";
import type { ChapterGoal } from "../../../../../../packages/engine";

/** Chapter dressing of a laboratory; other sets ignore it. */
export type RoomDress = { look: RoomLook; trophies: readonly ChapterGoal[] };

export type RoomSet =
  | "lab"
  | "desk"
  | "future"
  | "empty"
  | "office"
  | "showroom"
  | "library"
  | "mail"
  | "finance"
  | "facade"
  | "cutaway";

type EraPalette = {
  wall: string;
  wains: string;
  wood: string;
  dark: string;
  floor: "wood" | "tile" | "resin" | "grid";
  board: string;
  lamp: string;
  coat: string | null;
  bg: string;
};

export const ERA: Record<V4Era, EraPalette> = {
  1900: { wall: "#3a5866", wains: "#6b3f22", wood: "#a86c3e", dark: "#3a2416", floor: "wood", board: "#24412f", lamp: "#ffc477", coat: null, bg: "#0e141b" },
  1955: { wall: "#a9cdbf", wains: "#e9e4d2", wood: "#d8d4c8", dark: "#6f7f80", floor: "tile", board: "#e8e4d8", lamp: "#e9f6ff", coat: "#f4f4f0", bg: "#0f1a1c" },
  2020: { wall: "#e6e9ee", wains: "#d4d9e0", wood: "#f2f4f7", dark: "#7e8792", floor: "resin", board: "#20262e", lamp: "#ffffff", coat: "#f4f6f8", bg: "#d7dee6" },
  2041: { wall: "#1c2733", wains: "#243444", wood: "#2a3a4a", dark: "#141c24", floor: "grid", board: "#0a1a24", lamp: "#7fe7ff", coat: "#dfe9f2", bg: "#071018" },
};

const TEX: Record<string, THREE.CanvasTexture> = {};

function canvasTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  rep: [number, number] = [1, 1],
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function floorTex(kind: EraPalette["floor"]): THREE.CanvasTexture {
  if (TEX[kind]) return TEX[kind];
  if (kind === "wood") {
    TEX[kind] = canvasTex(256, 256, (g, w, h) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = ["#8a5a34", "#7e5130", "#93613a", "#845533"][i % 4];
        g.fillRect(0, (i * h) / 8, w, h / 8);
        g.fillStyle = "rgba(40,20,8,.5)";
        g.fillRect(0, (i * h) / 8, w, 2);
      }
    }, [2, 2]);
  } else if (kind === "tile") {
    TEX[kind] = canvasTex(128, 128, (g) => {
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i + j) % 2 ? "#d9d2bf" : "#8fa6a8";
          g.fillRect(i * 32, j * 32, 32, 32);
        }
      }
    }, [2, 1.5]);
  } else if (kind === "resin") {
    TEX[kind] = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = "#c7ccd4";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(0,0,0,.08)";
      g.strokeRect(0, 0, w, h);
    }, [4, 3]);
  } else {
    TEX[kind] = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = "#16212c";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(127,231,255,.35)";
      g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
    }, [8, 6]);
  }
  return TEX[kind];
}

const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);

const MAT = {
  brass: M({ color: "#c9a24a", metalness: 0.85, roughness: 0.3 }),
  copper: M({ color: "#c8783c", metalness: 0.8, roughness: 0.35 }),
  steel: M({ color: "#8a9096", metalness: 0.7, roughness: 0.4 }),
  black: M({ color: "#1e2226", metalness: 0.3, roughness: 0.5 }),
  paper: M({ color: "#f4efe4", roughness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#e8f4fb", transmission: 0.65, roughness: 0.08, thickness: 0.2, ior: 1.45 }),
  walnut: M({ color: "#6a4226", roughness: 0.6 }),
};

function mesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  cast = true,
): THREE.Mesh {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
}

const B = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, cast = true) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, cast);

export function device(kind: string): THREE.Group {
  const g = new THREE.Group();
  g.name = kind;
  const base = (w = 0.6, d = 0.45, h = 0.08, m: THREE.Material = MAT.walnut) => g.add(B(w, h, d, m, 0, h / 2, 0));

  if (kind === "prizma") {
    base(0.7, 0.4);
    g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 3), MAT.glass, 0, 0.2, 0));
    ["#e0573a", "#f0a040", "#f0e050", "#58b868", "#3a8ad0", "#7a5ad0"].forEach((c, i) => {
      const b = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, 0.02),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
      );
      b.position.set(0.25, 0.1, (i - 2.5) * 0.035);
      b.rotation.x = -Math.PI / 2;
      g.add(b);
    });
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 12), MAT.brass, -0.25, 0.2, 0));
  } else if (kind === "bobin") {
    base(0.5, 0.5, 0.15);
    for (let i = 0; i < 9; i++) {
      const t = mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), MAT.copper, 0, 0.22 + i * 0.06, 0);
      t.rotation.x = Math.PI / 2;
      g.add(t);
    }
    g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), MAT.brass, 0, 0.82, 0));
  } else if (kind === "pompa") {
    g.add(B(0.5, 0.38, 0.4, MAT.steel, 0, 0.19, 0));
    g.add(mesh(new THREE.SphereGeometry(0.17, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glass, 0, 0.38, 0));
    const h = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 8), MAT.steel, 0.3, 0.5, 0);
    h.rotation.z = 0.5;
    g.add(h);
  } else if (kind === "osiloskop") {
    g.add(B(0.55, 0.38, 0.45, M({ color: "#3a3f44", roughness: 0.6 }), 0, 0.19, 0));
    g.add(mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshBasicMaterial({ color: "#0c2a14" }), -0.06, 0.22, 0.226, false));
    const pts = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(-0.19 + i * 0.011, 0.22 + Math.sin(i / 2.5) * 0.05, 0.228));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#5aff7a" })));
  } else {
    base(0.45, 0.4);
    g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.34, 16), MAT.brass, 0, 0.24, 0));
  }
  return g;
}

const LOOKS: Record<string, { skin: string; hair: string; body: string }> = {
  ece: { skin: "#eec09e", hair: "#5a3418", body: "#5a2b45" },
  deniz: { skin: "#d9a07a", hair: "#141010", body: "#1f2f4a" },
  leyla: { skin: "#e8b896", hair: "#2a1a12", body: "#3d2a3a" },
  halil: { skin: "#e3b08a", hair: "#3a2618", body: "#2b2f3a" },
  halit: { skin: "#e3b08a", hair: "#e8e6e2", body: "#3a3a3a" },
};

/** Characters come from the painted kit; a lab coat means the 1955+ outfit. */
export function person(look = "ece", coat: string | null = null): THREE.Group {
  return person2(look, { era: coat ? 1955 : 1900 });
}
export function personV1(look = "ece", coat: string | null = null): THREE.Group {
  const L = LOOKS[look] ?? LOOKS.ece;
  const g = new THREE.Group();
  const body = M({ color: coat ?? L.body, roughness: 0.8 });
  const skin = M({ color: L.skin, roughness: 0.6 });
  const hair = M({ color: L.hair, roughness: 0.9 });
  const torso = mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), body, 0, 0.62, 0);
  torso.scale.set(1.15, 1, 0.8);
  g.add(torso);
  g.add(mesh(new THREE.SphereGeometry(0.15, 18, 14), skin, 0, 1.26, 0));
  g.add(mesh(new THREE.SphereGeometry(0.158, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2.1), hair, 0, 1.29, -0.01));
  return g;
}

export const CUTAWAY: Record<1 | 2 | 3 | 4, Array<[RoomSet, number, number]>> = {
  1: [["lab", 0, 0]],
  2: [["lab", 0, 0], ["office", 1, 0], ["library", 2, 0]],
  3: [["lab", 0, 0], ["lab", 1, 0], ["showroom", 2, 0], ["office", 0, 1], ["library", 1, 1]],
  4: [["lab", 0, 0], ["lab", 1, 0], ["lab", 2, 0], ["showroom", 3, 0], ["office", 0, 1], ["library", 1, 1], ["finance", 2, 1], ["mail", 3, 1], ["lab", 1, 2], ["library", 2, 2]],
};

export function buildRoom(set: RoomSet, era: V4Era = 1900, level: 1 | 2 | 3 | 4 = 3, dress?: RoomDress): THREE.Group {
  if (set === "cutaway") return buildCutaway(era, level);
  if (set === "facade") return buildFacade(level);
  if (set === "lab" || set === "desk" || set === "future") {
    const e = set === "future" ? 2041 : era;
    const night = e === 2041;
    const look = set === "future" ? undefined : dress?.look;
    const painted = labPainted(e, { night, look });
    if (look && dress) furnish(painted, look, dress.trophies);
    painted.userData.painted = { era: e, night, look };
    return painted;
  }

  const E = ERA[era];
  const g = new THREE.Group();
  const anchors: Record<string, THREE.Vector3> = {};
  const mWall = M({ color: E.wall, roughness: 0.9 });
  const mWains = M({ color: E.wains, roughness: 0.6 });
  const mWood = M({ color: E.wood, roughness: 0.55 });
  const mDark = M({ color: E.dark, roughness: 0.7 });
  const W = 8;
  const D = 6;
  const H = 3.2;

  const fl = mesh(new THREE.PlaneGeometry(W, D), M({ map: floorTex(E.floor), roughness: 0.7 }), 0, 0.006, 0, false);
  fl.rotation.x = -Math.PI / 2;
  g.add(fl);
  g.add(B(W, 0.3, D, mDark, 0, -0.16, 0, false));
  g.add(B(W, H, 0.15, mWall, 0, H / 2, -D / 2, false));
  g.add(B(0.15, H, D, mWall, -W / 2, H / 2, 0, false));
  g.add(B(W, 0.9, 0.18, mWains, 0, 0.45, -D / 2 + 0.02, false));
  g.add(B(0.18, 0.9, D, mWains, -W / 2 + 0.02, 0.45, 0, false));
  const win = mesh(new THREE.PlaneGeometry(2, 1.5), M({ color: "#9fc6e0", emissive: "#6a90b0", emissiveIntensity: 0.45 }), 1.8, 2.05, -D / 2 + 0.09, false);
  g.add(win);

  const desk = (x: number, z: number, w = 2.2, d = 0.9) => {
    g.add(B(w, 0.08, d, mWood, x, 0.78, z));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) =>
      g.add(B(0.07, 0.76, 0.07, mDark, x + a * (w / 2 - 0.08), 0.38, z + b * (d / 2 - 0.08))),
    );
  };

  desk(-0.6, -1.9, 2.6, 1.0);
  const put = (obj: THREE.Object3D, x: number, y: number, z: number, ry = 0) => {
    obj.position.set(x, y, z);
    obj.rotation.y = ry;
    g.add(obj);
    return obj;
  };

  // Lab sets are built by labPainted above; the remaining sets hold one founder figure.
  put(person("leyla", E.coat), 0, 0, 0.45, Math.PI);
  anchors.center = new THREE.Vector3(0, 1.4, 0);

  g.userData.anchors = anchors;
  return g;
}

function buildCutaway(era: V4Era, level: 1 | 2 | 3 | 4): THREE.Group {
  const g = new THREE.Group();
  const cells = CUTAWAY[level];
  const k = 0.5;
  const cols = Math.max(...cells.map((c) => c[1])) + 1;
  const rows = Math.max(...cells.map((c) => c[2])) + 1;
  const anchorObjects: Array<{ key: string; obj: THREE.Object3D }> = [];

  cells.forEach(([set, cx, cy], i) => {
    const r = buildRoom(set, era, level);
    r.scale.setScalar(k);
    r.position.set((cx - (cols - 1) / 2) * 8 * k * 1.02, cy * 3.6 * k, 0);
    g.add(r);
    const marker = new THREE.Object3D();
    marker.position.set(0, 1.8, 0);
    r.add(marker);
    anchorObjects.push({ key: `${set}_${i}`, obj: marker });
  });

  // Ensure world matrices are updated before converting anchors with localToWorld()
  g.updateMatrixWorld(true);
  const anchors: Record<string, THREE.Vector3> = {};
  for (const { key, obj } of anchorObjects) {
    anchors[key] = obj.localToWorld(new THREE.Vector3(0, 0, 0));
  }

  const ground = mesh(new THREE.PlaneGeometry(50, 30), M({ color: "#1e242b", roughness: 1 }), 0, -0.17, 0, false);
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);
  g.userData.anchors = anchors;
  g.userData.cutaway = { cols, rows };
  return g;
}

export function addLights(scene: THREE.Scene, era: V4Era = 1900, night = true, exterior = false) {
  // Painted labs bring their own light rig (day for 1900–2020, night for 2041).
  const painted = scene.children.find((c) => c.userData.painted)?.userData.painted as { era: V4Era; night: boolean; look?: RoomLook } | undefined;
  if (painted) return lights2(scene, painted);
  const E = ERA[era];
  scene.add(new THREE.HemisphereLight(night ? "#9fb8e0" : "#cfe2ff", "#3a2618", night ? (exterior ? 0.35 : 0.32) : 0.85));
  if (!exterior) {
    const lamp = new THREE.PointLight(E.lamp, night ? 22 : 7, 10, 1.5);
    lamp.position.set(0, 2.7, -0.3);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    scene.add(lamp);
  }
  const sun = new THREE.DirectionalLight(night ? "#8fb0ff" : "#fff3dc", night ? (exterior ? 0.6 : 0.15) : 2.2);
  sun.position.set(4, 7, exterior ? 9 : -9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
}
