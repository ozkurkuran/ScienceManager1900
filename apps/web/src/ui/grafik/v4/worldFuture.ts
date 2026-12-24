// ScienceManager1900 · Grafik v4 · furniture of the three invented chapters after 2026.
import * as THREE from "three";
import type { RoomLook } from "../../../components/roomLook";
import { ball, box, fill, glow, paint, put, rod } from "./worldPeriod";

const LEAVES = ["#3d6a3a", "#4d7a42", "#6d9a58"];
const timber = () => paint("#8a6a40", 0, 0.6);
const clay = () => paint("#a5523c", 0, 0.8);
const shell = () => paint("#e8ecf0", 0.15, 0.4);
const signal = () => paint("#d9622c", 0.1, 0.5);
const dark = () => paint("#24282b", 0.4, 0.55);
const chrome = () => paint("#c8ccd0", 0.6, 0.35);

/** Three troughs of herbs in a timber frame. */
function planter(g: THREE.Group): void {
  for (const x of [-0.52, 0.52]) box(g, 0.07, 1.95, 0.4, timber(), x, 0.98, 0);
  for (const [row, y] of [0.25, 0.85, 1.45].entries()) {
    box(g, 1.0, 0.18, 0.36, paint("#c98a5a"), 0, y, 0);
    for (let i = 0; i < 6; i++)
      ball(g, 0.11 + ((i + row) % 3) * 0.02, paint(LEAVES[(i + row) % 3]), -0.4 + i * 0.16, y + 0.17, ((i % 2) - 0.5) * 0.12);
  }
}

/** Robot arm on a pedestal, resting between two readings. */
function arm(g: THREE.Group): void {
  box(g, 0.8, 0.5, 0.6, paint("#d5dbe0", 0.2, 0.5), 0, 0.25, 0);
  rod(g, 0.2, 0.14, dark(), 0, 0.57, 0);
  rod(g, 0.09, 0.75, shell(), 0, 1.0, 0);
  ball(g, 0.14, signal(), 0, 1.4, 0);
  const fore = rod(g, 0.07, 0.72, shell(), 0.26, 1.64, 0);
  fore.rotation.z = -0.8;
  ball(g, 0.11, signal(), 0.52, 1.88, 0);
  rod(g, 0.05, 0.4, shell(), 0.52, 1.66, 0);
  for (const x of [-0.06, 0.06]) box(g, 0.03, 0.16, 0.05, dark(), 0.52 + x, 1.39, 0);
  box(g, 0.3, 0.05, 0.01, glow("#8fe0ea"), 0, 0.36, 0.305);
}

/** Small citrus tree with a bench around its pot. */
function tree(g: THREE.Group): void {
  put(g, new THREE.CylinderGeometry(0.34, 0.26, 0.5, 18), clay(), 0, 0.25, 0);
  rod(g, 0.05, 0.9, timber(), 0, 0.9, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    ball(g, 0.27, paint(LEAVES[i % 3]), Math.cos(a) * 0.24, 1.45 + (i % 3) * 0.17, Math.sin(a) * 0.2);
    ball(g, 0.05, paint("#ffa53a"), Math.cos(a) * 0.46, 1.36 + (i % 3) * 0.17, Math.sin(a) * 0.4);
  }
  box(g, 0.8, 0.07, 0.34, timber(), 0.75, 0.42, 0);
  for (const x of [0.42, 1.08]) box(g, 0.06, 0.4, 0.3, timber(), x, 0.2, 0);
}

export function futureFloorPiece(g: THREE.Group, kind: Extract<RoomLook["floorPiece"], "planter" | "arm" | "tree">): void {
  ({ planter, arm, tree })[kind](g);
}

/** Pegboard whose tools are all still in use. */
function tools(g: THREE.Group): void {
  box(g, 1.2, 1.1, 0.05, timber(), 0, 0, 0.025);
  for (const [x, h] of [[-0.42, 0.55], [-0.2, 0.42], [0.36, 0.5]]) {
    box(g, 0.05, h, 0.03, chrome(), x, 0.02, 0.07);
    box(g, 0.16, 0.12, 0.03, chrome(), x, h / 2, 0.07);
  }
  for (const [x, c] of [[0.0, "#d9622c"], [0.16, "#3f6b3a"]] as const) {
    rod(g, 0.045, 0.24, paint(c), x, 0.2, 0.08);
    rod(g, 0.014, 0.28, chrome(), x, -0.05, 0.08);
  }
  put(g, new THREE.TorusGeometry(0.13, 0.025, 8, 20), paint("#1f4e79"), 0.36, -0.36, 0.08);
}

/** Two shelves of notebooks, one spine for every few years of the institute. */
function shelf(g: THREE.Group): void {
  const spines = ["#7a2a26", "#2a4472", "#b8913e", "#2d5b33", "#5a3216", "#e8d8b0", "#3f6478"];
  for (const [row, y] of [-0.42, 0.12].entries()) {
    box(g, 1.3, 0.05, 0.24, timber(), 0, y, 0.12);
    for (let i = 0; i < 13; i++) {
      const h = 0.28 + ((i * 5 + row) % 4) * 0.03;
      box(g, 0.07, h, 0.18, paint(spines[(i * 3 + row) % spines.length]), -0.57 + i * 0.095, y + 0.03 + h / 2, 0.12);
    }
  }
}

export function futureWallPiece(g: THREE.Group, kind: "tools" | "shelf"): void {
  ({ tools, shelf })[kind](g);
}

/** Live picture of the sea outside: a moon and the tide of the day. */
export function tideSheet(g: CanvasRenderingContext2D): void {
  fill(g, "#12283c", 0, 0, 192, 256);
  g.fillStyle = "#f4e6c0";
  g.beginPath();
  g.arc(130, 66, 28, 0, Math.PI * 2);
  g.fill();
  ["#2b6f86", "#3fa7b5", "#6fc7cf", "#a8e0e2"].forEach((c, k) => {
    g.strokeStyle = c;
    g.lineWidth = 9;
    g.beginPath();
    for (let x = 0; x <= 192; x += 8) {
      const y = 140 + k * 28 + Math.sin(x / 22 + k * 1.3) * 9;
      if (x) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  });
}

export function futureDeskPiece(g: THREE.Group, kind: "kit" | "slate" | "notebook"): void {
  if (kind === "kit") {
    // An opened instrument with its screws in a dish.
    box(g, 0.34, 0.09, 0.26, paint("#6d9a58"), 0, 0.045, 0);
    box(g, 0.28, 0.02, 0.2, paint("#c9a24a", 0.5, 0.4), 0, 0.095, 0);
    rod(g, 0.05, 0.025, chrome(), 0.27, 0.013, 0.04);
    const driver = rod(g, 0.014, 0.26, signal(), -0.26, 0.015, 0.05);
    driver.rotation.x = Math.PI / 2;
  } else if (kind === "slate") {
    rod(g, 0.1, 0.02, chrome(), 0, 0.01, 0);
    const pane = box(g, 0.44, 0.3, 0.012, glow("#2d7f94"), 0, 0.2, 0);
    pane.rotation.x = -0.15;
    for (const [y, w] of [[0.27, 0.3], [0.21, 0.36], [0.15, 0.22]]) box(g, w, 0.014, 0.012, glow("#d8f4ff"), 0, y, 0.022);
  } else {
    box(g, 0.32, 0.035, 0.24, paint("#7a2a26"), 0, 0.018, 0);
    box(g, 0.3, 0.012, 0.22, paint("#f4efe4"), 0, 0.04, 0);
    rod(g, 0.01, 0.2, dark(), 0.05, 0.055, 0).rotation.z = Math.PI / 2;
    rod(g, 0.05, 0.09, clay(), 0.26, 0.045, -0.06);
  }
}
