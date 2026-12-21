import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { painter, type Paint } from "./pixel";

const MAX_SCALE = 5;

/** Largest whole-number scale that fits the available width (never fractional). */
export function useIntegerScale(artWidth: number, max = MAX_SCALE, artHeight?: number) {
  const ref = useRef<HTMLElement>(null);
  const [scale, setScale] = useState(2);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const parent = el.parentElement;
    const measure = () => {
      let fit = Math.floor(el.clientWidth / artWidth);
      // A parent that marks itself `--fit: 1` has a fixed height: leave room for its other children.
      if (artHeight && parent && getComputedStyle(parent).getPropertyValue("--fit").trim() === "1") {
        const others = [...parent.children].reduce((n, c) => (c === el ? n : n + c.getBoundingClientRect().height), 0);
        fit = Math.min(fit, Math.floor((parent.clientHeight - others) / artHeight));
      }
      setScale(Math.max(1, Math.min(max, fit)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (artHeight && parent) ro.observe(parent);
    return () => ro.disconnect();
  }, [artWidth, artHeight, max]);
  return { ref, scale };
}

const staticCache = new Map<string, HTMLCanvasElement>();
/** Draws `staticLayer` once per key into an offscreen canvas and reuses it. */
function cached(key: string, w: number, h: number, draw: (px: Paint) => void) {
  let c = staticCache.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (ctx) draw(painter(ctx));
    staticCache.set(key, c);
  }
  return c;
}

export function PixelCanvas({
  width,
  height,
  staticKey,
  staticLayer,
  draw,
  deps,
  label,
  overlay,
  className = "",
  maxScale,
  inline,
}: {
  width: number;
  height: number;
  staticKey: string;
  staticLayer: (px: Paint) => void;
  draw: (px: Paint) => void;
  deps: string;
  label?: string;
  overlay?: (scale: number) => ReactNode;
  className?: string;
  maxScale?: number;
  inline?: boolean;
}) {
  const { ref, scale } = useIntegerScale(width, maxScale, height);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(cached(staticKey, width, height, staticLayer), 0, 0);
    draw(painter(ctx));
    // `deps` is a serialised snapshot of what the dynamic layer depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deps, width, height, staticKey]);
  const Frame = inline ? "span" : "div";
  return (
    <Frame ref={(node) => { ref.current = node; }} className={"pixel-frame " + className}>
      <Frame className="pixel-stage" style={{ width: width * scale, height: height * scale }}>
        <canvas
          ref={canvas}
          width={width}
          height={height}
          className="pixel-canvas"
          style={{ width: width * scale, height: height * scale }}
          role={label ? "img" : undefined}
          aria-label={label}
          aria-hidden={label ? undefined : true}
        />
        {overlay?.(scale)}
      </Frame>
    </Frame>
  );
}
