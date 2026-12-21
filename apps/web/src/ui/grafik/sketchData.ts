import { profileFor } from "../../../../../packages/engine";

/** Pencil-sketch portraits of historical people, one lazily loaded SVG each (tools/portraits). */
const files = import.meta.glob("../../portraits/*.svg", { query: "?raw", import: "default" }) as Record<
  string,
  () => Promise<string>
>;
// Same folding as tools/portraits/build.py: NFKD, drop non-ASCII, hyphen-separate.
export const slug = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[^\x00-\x7f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const loaders = new Map(
  Object.entries(files).map(([path, load]) => [path.split("/").pop()!.replace(".svg", ""), load]),
);

/** Name of the historical person behind a staff id that has a sketch, if any. */
export function sketchName(id: number): string | undefined {
  const name = profileFor(id)?.name;
  return name && loaders.has(slug(name)) ? name : undefined;
}
