// ScienceManager1900 · Grafik v4 · period furniture for the painted laboratory.
// Everything is drawn from primitives: lamps, heaters, radios, posters and the chapter trophies.
import * as THREE from "three";
import { TROPHY, type Lamp, type RoomLook } from "../../../components/roomLook";
import type { ChapterGoal } from "../../../../../../packages/engine";
import { futureDeskPiece, futureFloorPiece, futureWallPiece, tideSheet } from "./worldFuture";

const cache = new Map<string, THREE.MeshStandardMaterial>();
export function paint(color: string, metalness = 0, roughness = 0.75): THREE.MeshStandardMaterial {
  const key = `${color}/${metalness}/${roughness}`;
  const known = cache.get(key);
  if (known) return known;
  const made = new THREE.MeshStandardMaterial({ color, metalness, roughness });
  cache.set(key, made);
  return made;
}
const lights = new Map<string, THREE.MeshBasicMaterial>();
export function glow(color: string): THREE.MeshBasicMaterial {
  const known = lights.get(color);
  if (known) return known;
  const made = new THREE.MeshBasicMaterial({ color });
  lights.set(color, made);
  return made;
}
const brass = () => paint("#c9a24a", 0.85, 0.3);
const steel = () => paint("#8a9096", 0.7, 0.4);
const iron = () => paint("#24282b", 0.4, 0.55);
const walnut = () => paint("#6a4226", 0, 0.5);

export function put(g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
}
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  put(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const rod = (g: THREE.Object3D, r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  put(g, new THREE.CylinderGeometry(r, r, h, 16), m, x, y, z);
export const ball = (g: THREE.Object3D, r: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  put(g, new THREE.SphereGeometry(r, 18, 12), m, x, y, z);
/** Disc whose face looks along +z. */
const disc = (g: THREE.Object3D, r: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = rod(g, r, d, m, x, y, z);
  o.rotation.x = Math.PI / 2;
  return o;
};

/** Floor-standing piece; its front looks along +z. */
export function floorPiece(look: RoomLook): THREE.Group {
  const g = new THREE.Group();
  switch (look.floorPiece) {
    case "stove": {
      rod(g, 0.3, 0.8, iron(), 0, 0.55, 0);
      for (const y of [0.17, 0.95]) rod(g, 0.35, 0.06, iron(), 0, y, 0);
      box(g, 0.26, 0.2, 0.04, glow("#ff8a2e"), 0, 0.42, 0.29);
      for (const x of [-0.09, 0, 0.09]) box(g, 0.02, 0.22, 0.05, iron(), x, 0.42, 0.3);
      rod(g, 0.09, 1.6, iron(), 0, 1.75, 0);
      const bend = rod(g, 0.09, 0.5, iron(), 0, 2.55, -0.2);
      bend.rotation.x = Math.PI / 2;
      rod(g, 0.12, 0.24, paint("#4a4640", 0.3, 0.6), 0.48, 0.14, 0.1);
      break;
    }
    case "crates":
      for (const [x, y, z, r] of [[-0.25, 0.28, 0, 0.1], [0.42, 0.28, 0.05, -0.15], [0.05, 0.84, 0, 0.25]]) {
        const crate = new THREE.Group();
        box(crate, 0.62, 0.52, 0.5, paint("#8d7043"));
        for (const e of [-0.21, 0.21]) box(crate, 0.64, 0.05, 0.52, paint("#5d482a"), 0, e, 0);
        box(crate, 0.2, 0.2, 0.02, paint("#d8cfb4"), 0, 0, 0.255);
        crate.position.set(x, y, z);
        crate.rotation.y = r;
        g.add(crate);
      }
      break;
    case "cabinet":
      box(g, 0.95, 1.5, 0.42, walnut(), 0, 0.78, 0);
      for (let i = 0; i < 5; i++)
        for (const x of [-0.23, 0.23]) {
          box(g, 0.42, 0.25, 0.03, paint("#8a5a34", 0, 0.5), x, 0.22 + i * 0.28, 0.21);
          box(g, 0.12, 0.03, 0.03, brass(), x, 0.22 + i * 0.28, 0.235);
        }
      box(g, 1.02, 0.06, 0.48, walnut(), 0, 1.55, 0);
      break;
    case "radio": {
      box(g, 0.8, 0.95, 0.42, walnut(), 0, 0.52, 0);
      const arch = put(g, new THREE.CylinderGeometry(0.4, 0.4, 0.42, 28, 1, false, 0, Math.PI), walnut(), 0, 0.99, 0);
      arch.rotation.set(Math.PI / 2, -Math.PI / 2, 0);
      disc(g, 0.25, 0.03, paint("#cdb68a"), 0, 1.0, 0.2);
      for (const x of [-0.12, 0, 0.12]) box(g, 0.03, 0.44, 0.04, walnut(), x, 1.0, 0.215);
      box(g, 0.42, 0.13, 0.03, glow("#ffd98a"), 0, 0.62, 0.21);
      for (const x of [-0.2, 0, 0.2]) disc(g, 0.045, 0.06, brass(), x, 0.42, 0.23);
      break;
    }
    case "rack":
    case "server": {
      const old = look.floorPiece === "rack";
      box(g, 0.8, 2, 0.6, paint(old ? "#4e5a55" : "#22272e", 0.35, 0.5), 0, 1, 0);
      for (let i = 0; i < 6; i++) {
        box(g, 0.7, 0.26, 0.02, paint(old ? "#66746d" : "#343b45", 0.3, 0.5), 0, 0.25 + i * 0.3, 0.305);
        if (old) for (const x of [-0.2, 0.06]) disc(g, 0.085, 0.03, paint("#efe9d6"), x, 0.25 + i * 0.3, 0.32);
        else box(g, 0.34, 0.03, 0.02, glow(i % 2 ? "#5fd38d" : "#5ab4ff"), -0.12, 0.25 + i * 0.3, 0.32);
        ball(g, 0.025, glow(old ? "#ff6a3a" : "#5fd38d"), 0.27, 0.25 + i * 0.3, 0.32);
      }
      break;
    }
    case "tape":
      for (const x of [-0.45, 0.45]) {
        box(g, 0.84, 1.95, 0.6, paint("#e7e2d3", 0.1, 0.5), x, 0.98, 0);
        box(g, 0.74, 0.95, 0.02, paint("#26343b", 0.2, 0.3), x, 1.38, 0.305);
        for (const y of [1.6, 1.15]) {
          disc(g, 0.19, 0.04, paint("#d8dcdf", 0.5, 0.35), x, y, 0.33);
          disc(g, 0.07, 0.05, paint("#d9622c"), x, y, 0.34);
        }
        for (const i of [0, 1, 2, 3]) box(g, 0.08, 0.05, 0.02, glow(["#ffb347", "#ff5a3a", "#8fe07a", "#ffe08a"][i]), x - 0.2 + i * 0.13, 0.72, 0.31);
        box(g, 0.86, 0.12, 0.62, paint("#d9622c"), x, 0.07, 0);
      }
      break;
    case "terminal":
      box(g, 1.1, 0.72, 0.6, paint("#5b3a20", 0, 0.5), 0, 0.36, 0);
      box(g, 0.66, 0.5, 0.5, paint("#d9ceb0"), 0, 1.0, -0.02);
      box(g, 0.5, 0.36, 0.02, paint("#0d1a10", 0, 0.2), 0, 1.02, 0.235);
      for (let i = 0; i < 5; i++) box(g, 0.36 - (i % 3) * 0.09, 0.02, 0.01, glow("#69f08a"), -0.03 - (i % 3) * 0.045, 1.13 - i * 0.055, 0.25);
      box(g, 0.62, 0.05, 0.2, paint("#4b4338"), 0, 0.75, 0.22);
      break;
    case "cooler":
      box(g, 0.42, 1.0, 0.4, paint("#eceae2"), 0, 0.5, 0);
      rod(g, 0.17, 0.42, paint("#8fc4e6", 0.1, 0.15), 0, 1.24, 0);
      box(g, 0.24, 0.2, 0.04, paint("#8a9098"), 0, 0.74, 0.2);
      box(g, 0.5, 0.56, 0.42, paint("#d8d4c6"), 0.62, 0.28, 0);
      box(g, 0.44, 0.03, 0.3, paint("#f6f4ee"), 0.62, 0.58, 0.02);
      break;
    case "planter":
    case "arm":
    case "tree":
      futureFloorPiece(g, look.floorPiece);
      break;
    case "none":
      break;
  }
  return g;
}

function canvasPicture(key: string, draw: (g: CanvasRenderingContext2D) => void): THREE.Material {
  const known = pictures.get(key);
  if (known) return known;
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) draw(g);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const made = new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
  pictures.set(key, made);
  return made;
}
const pictures = new Map<string, THREE.Material>();

type Pen = CanvasRenderingContext2D;
export const fill = (g: Pen, c: string, x: number, y: number, w: number, h: number) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const ring = (g: Pen, c: string, x: number, y: number, r: number, width: number) => {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
};
const line = (g: Pen, c: string, width: number, ...points: [number, number][]) => {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

/** Wall sheets carry drawings only, so no language is needed. */
const SHEETS: Partial<Record<RoomLook["wallPiece"], (g: Pen) => void>> = {
  map: (g) => {
    fill(g, "#d9cba0", 0, 0, 192, 256);
    g.fillStyle = "#a9a86e";
    for (const [x, y, r] of [[50, 60, 38], [84, 84, 44], [130, 66, 34], [70, 160, 46], [128, 176, 40]]) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    line(g, "#5a3a22", 3, [10, 126], [60, 112], [104, 132], [180, 110]);
    line(g, "#a3271c", 5, [44, 40], [70, 92], [62, 140], [96, 200]);
    for (const [x, y] of [[44, 40], [70, 92], [62, 140], [96, 200], [140, 70]]) {
      g.fillStyle = "#a3271c";
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
    }
  },
  deco: (g) => {
    fill(g, "#143b46", 0, 0, 192, 256);
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + (i * Math.PI) / 12;
      line(g, i % 2 ? "#e6b84c" : "#d9622c", 9, [96, 168], [96 + Math.cos(a) * 180, 168 + Math.sin(a) * 180]);
    }
    g.fillStyle = "#f4e6c0";
    g.beginPath();
    g.arc(96, 168, 46, Math.PI, 0);
    g.fill();
    fill(g, "#f4e6c0", 0, 168, 192, 10);
    for (const x of [30, 66, 102, 138]) fill(g, "#e6b84c", x, 190, 24, 44);
  },
  table: (g) => {
    fill(g, "#f4efdc", 0, 0, 192, 256);
    const colours = ["#d98a5a", "#7fae8a", "#7f9fc4", "#e2c46a"];
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++)
        if (y > 2 || x < 2 || x > 6 - y) fill(g, colours[(x * 2 + y) % 4], 9 + x * 20, 18 + y * 25, 17, 21);
  },
  atom: (g) => {
    fill(g, "#e4683a", 0, 0, 192, 256);
    g.strokeStyle = "#fdf3dc";
    g.lineWidth = 7;
    for (const a of [0, 1.05, 2.1]) {
      g.beginPath();
      g.ellipse(96, 118, 80, 28, a, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = "#1f5f6a";
    g.beginPath();
    g.arc(96, 118, 18, 0, Math.PI * 2);
    g.fill();
    fill(g, "#fdf3dc", 30, 220, 132, 8);
  },
  grid: (g) => {
    fill(g, "#22170c", 0, 0, 192, 256);
    for (let i = 0; i < 11; i++) {
      line(g, "#f08a2c", 3, [96 + (i - 5) * 10, 130], [96 + (i - 5) * 60, 256]);
      if (i < 7) line(g, "#f08a2c", 3, [0, 130 + i * i * 3.4], [192, 130 + i * i * 3.4]);
    }
    g.fillStyle = "#f7c04a";
    g.beginPath();
    g.arc(96, 92, 44, 0, Math.PI * 2);
    g.fill();
    for (const y of [92, 106, 120]) fill(g, "#22170c", 40, y, 112, 5);
  },
  net: (g) => {
    fill(g, "#f7f8f6", 0, 0, 192, 256);
    const dots: [number, number][] = [[40, 50], [140, 40], [96, 100], [40, 150], [150, 140], [90, 200], [160, 210]];
    dots.forEach((a, i) => dots.slice(i + 1).forEach((b, j) => (i + j) % 2 === 0 && line(g, "#9fb4c4", 3, a, b)));
    dots.forEach(([x, y], i) => {
      g.fillStyle = ["#2563a8", "#3d9a6a", "#d9622c"][i % 3];
      g.beginPath();
      g.arc(x, y, 12 + (i % 3) * 4, 0, Math.PI * 2);
      g.fill();
    });
  },
  sky: (g) => {
    fill(g, "#0c1738", 0, 0, 192, 256);
    for (let i = 0; i < 90; i++) fill(g, i % 5 ? "#c8d6ff" : "#ffe9b0", (i * 71) % 190, (i * 113) % 254, 2, 2);
    for (let i = 0; i < 5; i++) {
      g.strokeStyle = ["#6a4ab8", "#8a5ad0", "#c87ad8", "#f0b0d0", "#fff0d0"][i];
      g.lineWidth = 9;
      g.beginPath();
      g.ellipse(96, 128, 82 - i * 17, 30 - i * 6, -0.5, 0, Math.PI * 2);
      g.stroke();
    }
  },
};

/** Something on the wall, about 1 unit wide, facing +z with its centre at the origin. */
export function wallPiece(look: RoomLook): THREE.Group {
  const g = new THREE.Group();
  const kind = look.wallPiece;
  if (kind === "telephone") {
    box(g, 0.36, 0.72, 0.16, walnut(), 0, 0, 0.08);
    for (const x of [-0.09, 0.09]) ball(g, 0.065, brass(), x, 0.24, 0.18);
    const cup = put(g, new THREE.ConeGeometry(0.075, 0.18, 14, 1, true), iron(), 0, 0.02, 0.24);
    cup.rotation.x = -Math.PI / 2;
    rod(g, 0.03, 0.26, iron(), -0.25, 0.04, 0.1);
    box(g, 0.32, 0.03, 0.2, walnut(), 0, -0.22, 0.2);
    rod(g, 0.012, 0.16, brass(), 0.24, -0.02, 0.08).rotation.z = Math.PI / 2;
  } else if (kind === "dial") {
    box(g, 1.15, 0.8, 0.12, paint("#2f3a36", 0.35, 0.45), 0, 0, 0.06);
    for (const x of [-0.36, 0, 0.36]) {
      disc(g, 0.145, 0.04, paint("#c8ccd0", 0.7, 0.3), x, 0.15, 0.13);
      disc(g, 0.12, 0.05, paint("#f6f0dc"), x, 0.15, 0.135);
      box(g, 0.015, 0.1, 0.01, iron(), x + 0.02, 0.18, 0.17).rotation.z = -0.6 + x * 2;
      disc(g, 0.045, 0.07, iron(), x, -0.2, 0.14);
    }
  } else if (kind === "tools" || kind === "shelf") {
    futureWallPiece(g, kind);
  } else {
    const sheet = SHEETS[kind] ?? (kind === "tide" ? tideSheet : undefined);
    if (sheet) {
      box(g, 1.02, 1.34, 0.03, look.year < 1946 ? walnut() : look.year < 1991 ? steel() : paint("#dfe3e6"), 0, 0, 0.015);
      const picture = put(g, new THREE.PlaneGeometry(0.94, 1.26), canvasPicture(kind, sheet), 0, 0, 0.036);
      picture.castShadow = false;
    }
  }
  return g;
}

/** Small thing for the writing desk, facing +z. */
export function deskPiece(look: RoomLook): THREE.Group {
  const g = new THREE.Group();
  switch (look.deskPiece) {
    case "lamp":
      rod(g, 0.09, 0.025, brass(), 0, 0.012, 0);
      rod(g, 0.014, 0.34, brass(), 0, 0.18, 0);
      put(g, new THREE.CylinderGeometry(0.07, 0.15, 0.1, 18, 1, true), paint("#2f6a48", 0, 0.35), 0, 0.37, 0);
      ball(g, 0.045, glow(look.glow), 0, 0.34, 0);
      break;
    case "horn": {
      box(g, 0.4, 0.2, 0.3, walnut(), 0, 0.1, 0);
      for (const x of [-0.11, 0, 0.11]) disc(g, 0.035, 0.03, brass(), x, 0.1, 0.155);
      const neck = rod(g, 0.022, 0.26, iron(), 0, 0.32, -0.05);
      neck.rotation.x = 0.15;
      const horn = put(g, new THREE.CylinderGeometry(0.2, 0.03, 0.3, 22, 1, true), paint("#1f2a2a", 0.3, 0.4), 0, 0.5, 0.05);
      horn.rotation.x = 1.15;
      (horn.material as THREE.Material).side = THREE.DoubleSide;
      break;
    }
    case "typewriter":
      box(g, 0.4, 0.1, 0.34, iron(), 0, 0.05, 0);
      box(g, 0.36, 0.1, 0.14, iron(), 0, 0.14, -0.08);
      rod(g, 0.035, 0.46, iron(), 0, 0.21, -0.1).rotation.z = Math.PI / 2;
      box(g, 0.24, 0.2, 0.01, paint("#f4efe4"), 0, 0.31, -0.11);
      for (let i = 0; i < 10; i++) disc(g, 0.014, 0.015, paint("#efe9d6"), -0.14 + (i % 5) * 0.07, 0.11, 0.06 + Math.floor(i / 5) * 0.06).rotation.x = 0;
      break;
    case "set":
      box(g, 0.44, 0.27, 0.2, paint("#8a3a2a", 0, 0.35), 0, 0.14, 0);
      box(g, 0.2, 0.17, 0.02, paint("#d8c69a"), -0.08, 0.15, 0.1);
      disc(g, 0.055, 0.03, glow("#ffe0a0"), 0.13, 0.17, 0.11);
      break;
    case "calculator":
      box(g, 0.3, 0.08, 0.38, paint("#3a3530"), 0, 0.04, 0);
      box(g, 0.24, 0.02, 0.08, glow("#ff5a3a"), 0, 0.09, -0.12);
      for (let i = 0; i < 12; i++) box(g, 0.05, 0.02, 0.04, paint(i % 4 === 3 ? "#d9622c" : "#e8e0c8"), -0.09 + (i % 4) * 0.06, 0.09, -0.02 + Math.floor(i / 4) * 0.06);
      break;
    case "pc":
      box(g, 0.44, 0.1, 0.4, paint("#d8d0ba"), 0, 0.05, 0);
      box(g, 0.38, 0.32, 0.34, paint("#e0d9c4"), 0, 0.28, 0);
      box(g, 0.29, 0.22, 0.01, glow("#2f6fb8"), 0, 0.29, 0.175);
      box(g, 0.12, 0.09, 0.01, glow("#e8f0f8"), -0.05, 0.31, 0.182);
      break;
    case "kit":
    case "slate":
    case "notebook":
      futureDeskPiece(g, look.deskPiece);
      break;
    case "none":
      break;
  }
  return g;
}

/** Hanging lamp; the origin is on the ceiling line. */
export function ceilingLamp(kind: Lamp, light: string): THREE.Group {
  const g = new THREE.Group();
  if (kind === "gas") {
    rod(g, 0.014, 0.6, brass(), 0, -0.3, 0);
    rod(g, 0.012, 0.62, brass(), 0, -0.6, 0).rotation.z = Math.PI / 2;
    for (const x of [-0.31, 0.31]) {
      rod(g, 0.02, 0.1, brass(), x, -0.56, 0);
      put(g, new THREE.CylinderGeometry(0.12, 0.07, 0.17, 16, 1, true), paint("#f3e2bd", 0, 0.4), x, -0.44, 0);
      ball(g, 0.055, glow(light), x, -0.46, 0);
    }
  } else if (kind === "bulb") {
    rod(g, 0.007, 0.95, iron(), 0, -0.47, 0);
    rod(g, 0.03, 0.09, iron(), 0, -0.97, 0);
    ball(g, 0.075, glow(light), 0, -1.07, 0);
  } else if (kind === "ring") {
    for (const x of [-0.3, 0.3]) rod(g, 0.006, 0.5, steel(), x, -0.25, 0);
    put(g, new THREE.TorusGeometry(0.42, 0.035, 8, 36), glow(light), 0, -0.5, 0).rotation.x = Math.PI / 2;
  } else {
    rod(g, 0.02, 0.5, kind === "globe" ? brass() : steel(), 0, -0.25, 0);
    rod(g, 0.08, 0.05, brass(), 0, -0.5, 0);
    ball(g, 0.2, glow(light), 0, -0.68, 0);
  }
  return g;
}

function trophy(goal: ChapterGoal): THREE.Group {
  const [shape, colour] = TROPHY[goal];
  const g = new THREE.Group();
  const metal = paint(colour, 0.65, 0.35);
  box(g, 0.17, 0.05, 0.13, walnut(), 0, 0.025, 0);
  if (shape === "cup") {
    rod(g, 0.016, 0.09, metal, 0, 0.09, 0);
    put(g, new THREE.CylinderGeometry(0.085, 0.035, 0.14, 16), metal, 0, 0.2, 0);
    for (const x of [-0.09, 0.09]) put(g, new THREE.TorusGeometry(0.04, 0.01, 6, 14), metal, x, 0.21, 0);
  } else if (shape === "medal") {
    disc(g, 0.095, 0.03, metal, 0, 0.15, 0);
    disc(g, 0.06, 0.036, brass(), 0, 0.15, 0);
  } else if (shape === "globe") {
    rod(g, 0.012, 0.06, brass(), 0, 0.08, 0);
    ball(g, 0.08, metal, 0, 0.18, 0);
    put(g, new THREE.TorusGeometry(0.098, 0.008, 6, 24), brass(), 0, 0.18, 0).rotation.y = 0.6;
  } else if (shape === "book") {
    box(g, 0.05, 0.22, 0.15, paint(colour), -0.03, 0.16, 0);
    box(g, 0.045, 0.19, 0.14, paint("#2a4472"), 0.025, 0.145, 0);
  } else if (shape === "scales") {
    rod(g, 0.012, 0.2, metal, 0, 0.15, 0);
    box(g, 0.2, 0.014, 0.014, metal, 0, 0.24, 0);
    for (const x of [-0.09, 0.09]) rod(g, 0.045, 0.014, metal, x, 0.15, 0);
  } else {
    const spire = put(g, new THREE.ConeGeometry(0.055, 0.24, 4), metal, 0, 0.17, 0);
    spire.rotation.y = Math.PI / 4;
  }
  return g;
}

/** Shelf on a wall with what the finished chapters left; the newest stands on the right. */
export function trophyShelf(goals: readonly ChapterGoal[], width: number): THREE.Group {
  const g = new THREE.Group();
  const GAP = 0.23;
  const shown = goals.slice(-Math.floor(width / GAP));
  if (!shown.length) return g;
  box(g, width, 0.04, 0.2, walnut(), 0, 0, 0.1);
  for (const x of [-width / 2 + 0.12, width / 2 - 0.12]) box(g, 0.03, 0.14, 0.14, brass(), x, -0.08, 0.07);
  shown.forEach((goal, i) => {
    const o = trophy(goal);
    o.position.set((i - (shown.length - 1) / 2) * GAP, 0.02, 0.1);
    g.add(o);
  });
  return g;
}

/** Low display case with every trophy: six in front, older ones on a step behind. */
export function trophyCase(goals: readonly ChapterGoal[]): THREE.Group {
  const g = new THREE.Group();
  if (!goals.length) return g;
  const ROW = 6;
  const GAP = 0.31;
  const HEIGHT = 0.62;
  box(g, 2, HEIGHT, 0.62, walnut(), 0, HEIGHT / 2, 0);
  for (const x of [-0.66, 0, 0.66]) box(g, 0.58, HEIGHT - 0.18, 0.02, paint("#8a5a34", 0, 0.5), x, HEIGHT / 2, 0.312);
  box(g, 2.06, 0.04, 0.68, paint("#efe3c4"), 0, HEIGHT, 0);
  const rows = [goals.slice(-ROW), goals.slice(0, -ROW)];
  if (rows[1].length) box(g, 2, 0.16, 0.24, walnut(), 0, HEIGHT + 0.1, -0.2);
  rows.forEach((row, back) =>
    row.forEach((goal, i) => {
      const o = trophy(goal);
      o.scale.setScalar(1.55);
      o.position.set((i - (row.length - 1) / 2) * GAP, HEIGHT + (back ? 0.18 : 0.02), back ? -0.2 : 0.14);
      g.add(o);
    }),
  );
  return g;
}

/** Places the pieces of a chapter in the 8 × 6 painted laboratory. */
export function furnish(room: THREE.Group, look: RoomLook, trophies: readonly ChapterGoal[]): void {
  const place = (o: THREE.Object3D, x: number, y: number, z: number, turn = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = turn;
    room.add(o);
  };
  const TO_ROOM = Math.PI / 2;
  place(floorPiece(look), -3.45, 0, 2.2, TO_ROOM);
  place(wallPiece(look), -3.92, 2.05, look.floorPiece === "stove" || look.floorPiece === "tape" ? 1.35 : 1.7, TO_ROOM);
  place(deskPiece(look), 1.25, 0.84, 1.2, 0.35);
  place(trophyCase(trophies), -1.1, 0, 2.5, 0.12);
}
