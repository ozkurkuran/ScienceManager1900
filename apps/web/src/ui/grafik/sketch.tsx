import "./sketch.css";
import { useEffect, useState } from "react";
import { member } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { loaders, sketchName, slug } from "./sketchData";

export function SketchPortrait({ name, small }: { name: string; small?: boolean }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let live = true;
    loaders
      .get(slug(name))
      ?.()
      .then((svg) => live && setUrl("data:image/svg+xml," + encodeURIComponent(svg)));
    return () => {
      live = false;
    };
  }, [name]);
  return (
    <span className={"sketch-portrait" + (small ? " sketch-small" : "")}>
      {url && <img src={url} alt={name} width={small ? 36 : 96} height={small ? 45 : 120} />}
    </span>
  );
}

/** Small sketch avatar for a staff slot; renders nothing for people without a sketch. */
export function SlotSketch({ slot }: { slot: number }) {
  const { view: v } = useView();
  const name = sketchName(v.lab.institute ? member(v.lab.institute, slot).id : slot);
  return name ? <SketchPortrait name={name} small /> : null;
}
export { sketchName };
