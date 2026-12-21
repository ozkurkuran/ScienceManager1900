import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { painter, type Paint } from "../../../components/pixel";

/**
 * Pixel art drawn at art resolution and shown at the largest whole-number
 * scale that fits both the width and the height of its box.
 */
export function ArtCanvas({
  width,
  height,
  draw,
  deps,
  max = 6,
  className = "",
  label,
  layers = [],
  children,
}: {
  width: number;
  height: number;
  draw: (px: Paint) => void;
  deps: string;
  max?: number;
  className?: string;
  label?: string;
  /** Extra canvases drawn on top (for example a glowing sprite). */
  layers?: { className: string; draw: (px: Paint) => void }[];
  children?: (scale: number) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(2);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const fit = Math.min(
        Math.floor(el.clientWidth / width),
        el.clientHeight ? Math.floor(el.clientHeight / height) : Infinity,
      );
      setScale(Math.max(1, Math.min(max, fit)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height, max]);
  return (
    <div ref={box} className={"gc-art " + className}>
      <div className="gc-art-stage" style={{ width: width * scale, height: height * scale }}>
        <Layer width={width} height={height} scale={scale} draw={draw} deps={deps} label={label} />
        {layers.map((l, i) => (
          <Layer
            key={i}
            width={width}
            height={height}
            scale={scale}
            draw={l.draw}
            deps={deps}
            className={l.className}
          />
        ))}
        {children?.(scale)}
      </div>
    </div>
  );
}

function Layer({
  width,
  height,
  scale,
  draw,
  deps,
  label,
  className = "",
}: {
  width: number;
  height: number;
  scale: number;
  draw: (px: Paint) => void;
  deps: string;
  label?: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    draw(painter(ctx));
    // `deps` is a serialised snapshot of what the drawing depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deps, width, height]);
  return (
    <canvas
      ref={canvas}
      width={width}
      height={height}
      className={"gc-canvas " + className}
      style={{ width: width * scale, height: height * scale }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
