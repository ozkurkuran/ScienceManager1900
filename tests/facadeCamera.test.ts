import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { buildRoom } from "../apps/web/src/ui/grafik/v4/worldKit";
import { fitBuilding } from "../apps/web/src/ui/grafik/v4/facadeCamera";

const FOV = 36;

/** Screen extent (normalised device coordinates) of the building, ground plane left out. */
function extent(level: 1 | 2 | 3 | 4, aspect: number) {
  const root = buildRoom("facade", 1900, level);
  const view = fitBuilding(THREE, root, FOV, aspect);
  const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 200);
  camera.position.copy(view.position);
  camera.lookAt(view.target);
  camera.updateMatrixWorld(true);
  const box = new THREE.Box3();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.geometry.type !== "PlaneGeometry") box.expandByObject(m);
  });
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        const p = new THREE.Vector3(x, y, z).project(camera);
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      }
  return { minX, maxX, minY, maxY };
}

describe("facade camera", () => {
  for (const level of [1, 2, 3, 4] as const)
    for (const aspect of [0.6, 1.46, 2.2])
      it(`shows the whole stage ${level} building at aspect ${aspect}`, () => {
        const e = extent(level, aspect);
        // Every corner, roof included, is inside the frame.
        for (const v of [e.minX, e.maxX, e.minY, e.maxY]) expect(Math.abs(v)).toBeLessThanOrEqual(1);
        // The building is not a speck: it spans at least half of the tighter dimension.
        expect(Math.max(e.maxX - e.minX, e.maxY - e.minY)).toBeGreaterThan(1);
      });
});
