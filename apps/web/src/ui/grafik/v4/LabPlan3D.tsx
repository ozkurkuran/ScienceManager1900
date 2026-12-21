import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { PlanModel } from "./labPlanKit";

type View = ReturnType<typeof import("./labPlanKit").createPlanView>;

/** 3D replacement for the pixel canvas of the lab layout plan; the SVG overlay stays on top. */
export function LabPlan3D({
  model,
  width,
  height,
  maxScale,
  overlay,
  onFail,
}: {
  model: PlanModel;
  width: number;
  height: number;
  maxScale: number;
  overlay: (scale: number) => ReactNode;
  /** No WebGL: the caller falls back to the flat scene. */
  onFail: () => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fail = useRef(onFail);
  fail.current = onFail;
  const [view, setView] = useState<View | null>(null);
  const [scale, setScale] = useState(2);
  const key = JSON.stringify(model);

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => setScale(Math.max(1, Math.min(maxScale, el.clientWidth / width)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, maxScale]);

  useEffect(() => {
    let cancelled = false;
    let made: View | undefined;
    import("./labPlanKit")
      .then((kit) => {
        if (cancelled || !canvas.current) return;
        made = kit.createPlanView(canvas.current);
        setView(made);
      })
      .catch(() => {
        if (!cancelled) fail.current();
      });
    return () => {
      cancelled = true;
      made?.dispose();
    };
  }, []);

  useEffect(() => {
    view?.draw(JSON.parse(key) as PlanModel, width, height, scale);
  }, [view, key, width, height, scale]);

  return (
    <div ref={frame} className="pixel-frame lab-3d">
      <div className="pixel-stage" style={{ width: width * scale, height: height * scale }}>
        <canvas
          ref={canvas}
          data-ready={view !== null}
          style={{ display: "block", width: width * scale, height: height * scale }}
          aria-hidden
        />
        {overlay(scale)}
      </div>
    </div>
  );
}
