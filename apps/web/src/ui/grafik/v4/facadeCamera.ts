import type * as Three from "three";

/** Seen from the front right and above, like the pre-rendered facade image. */
const FACADE_VIEW = [0.6, 0.5, 1] as const;
/** The outermost corner lands at this share of the half-frame, leaving a margin. */
const FACADE_FILL = 0.88;
const SEARCH_STEPS = 40;

/**
 * Camera position that shows the whole building in the canvas: the camera keeps
 * one viewing direction and moves back until every corner of the building's box
 * fits the frame. The ground plane is left out: it is far larger than the building.
 */
export function fitBuilding(
  THREE: typeof Three,
  root: Three.Object3D,
  fovDeg: number,
  aspect: number,
) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  root.traverse((o) => {
    const m = o as Three.Mesh;
    if (m.isMesh && m.geometry.type !== "PlaneGeometry") box.expandByObject(m);
  });
  const target = box.getCenter(new THREE.Vector3());
  const radius = Math.max(0.5, box.getBoundingSphere(new THREE.Sphere()).radius);
  const direction = new THREE.Vector3(...FACADE_VIEW).normalize();
  const corners = [box.min.x, box.max.x].flatMap((x) =>
    [box.min.y, box.max.y].flatMap((y) => [box.min.z, box.max.z].map((z) => new THREE.Vector3(x, y, z))),
  );
  const camera = new THREE.PerspectiveCamera(fovDeg, Math.max(0.1, aspect), 0.01, radius * 400);
  const spread = (distance: number) => {
    camera.position.copy(target).addScaledVector(direction, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    let most = 0;
    for (const c of corners) {
      const p = c.clone().project(camera);
      most = Math.max(most, Math.abs(p.x), Math.abs(p.y));
    }
    return most;
  };
  // Inside the bounding sphere corners can sit behind the camera: start just outside it.
  let near = radius * 1.01;
  let far = radius * 200;
  for (let i = 0; i < SEARCH_STEPS; i++) {
    const mid = (near + far) / 2;
    if (spread(mid) > FACADE_FILL) near = mid;
    else far = mid;
  }
  return { target, position: target.clone().addScaledVector(direction, far) };
}
