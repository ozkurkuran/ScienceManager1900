import { useEffect, useRef, useState } from "react";
import { RotateCcw, RefreshCw } from "lucide-react";
import { useI18n } from "../../../i18n";
import type { V4Era } from "./assets";
import type { RoomSet } from "./worldKit";
import { fitBuilding } from "./facadeCamera";
import { roomLook } from "../../../components/roomLook";
import type { ChapterGoal } from "../../../../../../packages/engine";

function detectQuality(): "high" | "medium" | "low" {
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const mem = typeof navigator !== "undefined" ? (navigator as { deviceMemory?: number }).deviceMemory || 4 : 4;
  if (cores >= 8 && mem >= 8) return "high";
  if (cores >= 4 && mem >= 4) return "medium";
  return "low";
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Progressive live Three.js diorama canvas with OrbitControls (drag to rotate,
 * wheel to zoom, right-drag to pan) and auto-rotate toggle.
 * Falls back automatically to the pre-rendered v4 image when WebGL is unavailable
 * or too slow on Low tier. Renders on demand (change/resize, or while auto-rotating).
 */
export function LiveDiorama({
  set,
  era,
  level = 3,
  fallbackSrc,
  alt,
  className = "",
  interactive = true,
  room,
  trophies = "",
}: {
  set: RoomSet;
  era: V4Era;
  level?: 1 | 2 | 3 | 4;
  fallbackSrc: string;
  alt: string;
  className?: string;
  interactive?: boolean;
  /** Year whose furniture the laboratory shows. */
  room?: number;
  /** Goals of finished chapters, comma separated so the scene rebuilds only on a change. */
  trophies?: string;
}) {
  const { pick } = useI18n();
  const hostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ reset: () => void; setSpin: (on: boolean) => void } | null>(null);
  const [liveReady, setLiveReady] = useState(false);
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    controlsRef.current?.setSpin(spin);
  }, [spin]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !hasWebGL()) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;

    Promise.all([
      import("three"),
      import("three/examples/jsm/controls/OrbitControls.js"),
      import("./worldKit"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ])
      .then(([THREE, { OrbitControls }, kit, { RoomEnvironment }]) => {
        if (cancelled || !host) return;
        const w = host.clientWidth || 640;
        const h = host.clientHeight || 400;
        const tier = detectQuality();

        const renderer = new THREE.WebGLRenderer({ antialias: tier !== "low", alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === "high" ? 2 : tier === "medium" ? 1.5 : 1));
        renderer.setSize(w, h);
        renderer.shadowMap.enabled = tier !== "low";
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(kit.ERA[era].bg);
        const root = kit.buildRoom(
          set,
          era,
          level,
          room === undefined
            ? undefined
            : { look: roomLook(room), trophies: trophies.split(",").filter(Boolean) as ChapterGoal[] },
        );
        scene.add(root);
        kit.addLights(scene, era, true, set === "facade");
        // The facade pictures were rendered with this soft environment light; without it the brick reads black.
        let environment: { dispose: () => void } | undefined;
        if (set === "facade") {
          const pmrem = new THREE.PMREMGenerator(renderer);
          const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
          scene.environment = target.texture;
          pmrem.dispose();
          environment = target;
        }

        const aspect = w / Math.max(1, h);
        const frustum = set === "cutaway" ? 8.5 : set === "facade" ? 9 : 6.2;
        const camera = new THREE.PerspectiveCamera(
          set === "facade" ? 36 : 34,
          aspect,
          0.1,
          100,
        );
        const defaultPos = new THREE.Vector3(
          set === "facade" ? 4 : 10,
          set === "facade" ? 5 : 8.5,
          set === "cutaway" ? 15 : 11.5,
        );
        const defaultTarget = new THREE.Vector3(0, set === "cutaway" ? 1.6 : 1.0, 0);
        // The facade grows with the institute: frame the whole building, wings and roof included.
        const fit = () => {
          if (set !== "facade") return;
          const view = fitBuilding(THREE, root, camera.fov, camera.aspect);
          defaultPos.copy(view.position);
          defaultTarget.copy(view.target);
        };
        fit();
        camera.position.copy(defaultPos);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.target.copy(defaultTarget);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.maxPolarAngle = Math.PI * 0.48;
        controls.minDistance = 4.5;
        controls.maxDistance = Math.max(set === "cutaway" ? 28 : 24, defaultPos.distanceTo(defaultTarget) * 1.5);
        controls.autoRotateSpeed = 0.9;
        controls.enabled = interactive;
        controls.update();

        const t0 = performance.now();
        renderer.render(scene, camera);
        const frameMs = performance.now() - t0;

        if (tier === "low" && frameMs > 42) {
          controls.dispose();
          environment?.dispose();
          renderer.dispose();
          return;
        }

        renderer.domElement.className = "v4-live-canvas";
        renderer.domElement.setAttribute("aria-label", alt);
        host.appendChild(renderer.domElement);
        setLiveReady(true);

        let raf = 0;
        let spinning = false;
        let dirty = false;

        const renderNow = () => {
          renderer.render(scene, camera);
        };

        const loop = () => {
          raf = 0;
          const moved = controls.update();
          if (moved || dirty || spinning) {
            dirty = false;
            renderNow();
          }
          if (spinning || moved) {
            raf = requestAnimationFrame(loop);
          }
        };

        const kick = () => {
          dirty = true;
          if (!raf) raf = requestAnimationFrame(loop);
        };

        controls.addEventListener("change", kick);

        controlsRef.current = {
          reset: () => {
            camera.position.copy(defaultPos);
            controls.target.copy(defaultTarget);
            controls.update();
            kick();
          },
          setSpin: (on: boolean) => {
            spinning = on;
            controls.autoRotate = on;
            kick();
          },
        };

        const onResize = () => {
          const nw = host.clientWidth || w;
          const nh = host.clientHeight || h;
          camera.aspect = nw / Math.max(1, nh);
          camera.updateProjectionMatrix();
          if (set === "facade") {
            // Re-frame only while the player has not moved the camera away from the default view.
            const untouched =
              camera.position.distanceTo(defaultPos) < 0.01 && controls.target.distanceTo(defaultTarget) < 0.01;
            fit();
            if (untouched) {
              camera.position.copy(defaultPos);
              controls.target.copy(defaultTarget);
              controls.maxDistance = Math.max(24, defaultPos.distanceTo(defaultTarget) * 1.5);
              controls.update();
            }
          }
          renderer.setSize(nw, nh);
          // keep frustum unused warning clean
          void frustum;
          renderNow();
        };
        window.addEventListener("resize", onResize);
        // The host also changes size when the fallback image loads or the layout reflows.
        const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(onResize);
        observer?.observe(host);

        dispose = () => {
          if (raf) cancelAnimationFrame(raf);
          window.removeEventListener("resize", onResize);
          observer?.disconnect();
          controls.removeEventListener("change", kick);
          controls.dispose();
          environment?.dispose();
          renderer.dispose();
          renderer.domElement.remove();
          controlsRef.current = null;
        };
      })
      .catch(() => {
        // Stay gracefully on pre-rendered fallback image
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [set, era, level, alt, interactive, room, trophies]);

  return (
    <div ref={hostRef} className={"v4-live-host " + className} data-live={liveReady}>
      <img className="v4-lab-img" src={fallbackSrc} alt={alt} />
      {liveReady && interactive && (
        <div className="v4-live-ctl" role="group" aria-label={pick("3D kamera|3D camera")}>
          <button
            type="button"
            className="v4-live-btn"
            aria-pressed={spin}
            onClick={() => setSpin((s) => !s)}
          >
            <RefreshCw size={14} aria-hidden />
            {pick("Dondur|Auto-rotate")}
          </button>
          <button
            type="button"
            className="v4-live-btn"
            onClick={() => controlsRef.current?.reset()}
            aria-label={pick("Kamerayı sıfırla|Reset camera")}
          >
            <RotateCcw size={14} aria-hidden />
            {pick("Sıfırla|Reset")}
          </button>
        </div>
      )}
    </div>
  );
}
