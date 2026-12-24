import { chapterYears, type ChapterGoal } from "../../../../packages/engine";

/**
 * What the laboratory looks like in each chapter. One table feeds the 3D rooms
 * and the flat drawing, so both show the same walls, light and furniture.
 */
export type Lamp = "gas" | "bulb" | "globe" | "tube" | "panel" | "ring";
export type Furniture = "stove" | "crates" | "radio" | "cabinet" | "rack" | "tape" | "terminal" | "server" | "cooler" | "planter" | "arm" | "tree" | "none";
export type WallPiece = "telephone" | "poster" | "map" | "deco" | "dial" | "table" | "atom" | "grid" | "net" | "sky" | "tools" | "tide" | "shelf" | "none";
export type DeskPiece = "lamp" | "horn" | "typewriter" | "set" | "calculator" | "pc" | "kit" | "slate" | "notebook" | "none";

export type RoomLook = {
  year: number;
  wall: string;
  wallDark: string;
  /** Lower wall: "wood" panels, a painted colour, or bare. */
  wains: string | "wood" | "none";
  floor: readonly [string, string];
  /** Boards keep their grain; other floors are laid as two-colour tiles. */
  boards: boolean;
  trim: string;
  lamp: Lamp;
  glow: string;
  sun: string;
  daylight: number;
  /** Colour of the work coats; null keeps street clothes. */
  coat: string | null;
  floorPiece: Furniture;
  wallPiece: WallPiece;
  deskPiece: DeskPiece;
};

const look = (
  i: number,
  [wall, wallDark, wains, trim]: [string, string, string, string],
  floor: readonly [string, string, boolean],
  [lamp, glow, sun, daylight]: [Lamp, string, string, number],
  coat: string | null,
  pieces: [Furniture, WallPiece, DeskPiece],
): RoomLook => ({
  year: chapterYears[i][0],
  wall,
  wallDark,
  wains,
  trim,
  floor: [floor[0], floor[1]],
  boards: floor[2],
  lamp,
  glow,
  sun,
  daylight,
  coat,
  floorPiece: pieces[0],
  wallPiece: pieces[1],
  deskPiece: pieces[2],
});

export const ROOM_LOOKS: readonly RoomLook[] = [
  look(0, ["#4d6f7a", "#3a5560", "wood", "#d9cdb0"], ["#9a6538", "#875631", true], ["gas", "#ffc477", "#ffd9a0", 2.9], null, ["stove", "none", "none"]),
  look(1, ["#8a7a42", "#6d6033", "wood", "#e2d3a4"], ["#b57c48", "#9c683a", true], ["gas", "#ffd08a", "#ffdca8", 3.2], null, ["stove", "telephone", "lamp"]),
  look(2, ["#6b6a62", "#53524c", "#3e4238", "#a29c88"], ["#6b5644", "#5a4738", true], ["bulb", "#ffd9a0", "#d5dbe0", 2.4], null, ["crates", "map", "lamp"]),
  look(3, ["#e0c98f", "#c4ab70", "#7c3f2c", "#f3e6c4"], ["#c08a55", "#a87443", true], ["globe", "#fff0cf", "#ffe6b8", 3.6], null, ["cabinet", "deco", "horn"]),
  look(4, ["#a9b8a0", "#8c9b84", "#34503f", "#dfe3d2"], ["#d8cfb4", "#7c3b33", false], ["globe", "#fff6e2", "#fff0d4", 3.3], "#eeede4", ["radio", "dial", "typewriter"]),
  look(5, ["#9fc4b6", "#82a698", "#e9e4d2", "#eeeadc"], ["#d9d2bf", "#7f989a", false], ["tube", "#f4fbff", "#fff6e8", 3.2], "#f1f0ea", ["rack", "table", "set"]),
  look(6, ["#e3d3ae", "#c9b78f", "#2f7f86", "#f6efdc"], ["#e6dcc2", "#d98a4a", false], ["tube", "#fbfdff", "#fff3dc", 3.4], "#f6f5ef", ["tape", "atom", "typewriter"]),
  look(7, ["#c99a45", "#a97d33", "#6b4526", "#e9dcb8"], ["#8a4f2e", "#774226", false], ["tube", "#fff4d8", "#ffe9c0", 3.1], "#f4f1e6", ["terminal", "grid", "calculator"]),
  look(8, ["#d9d5c8", "#bfbaab", "none", "#8f98a3"], ["#5d7396", "#54698a", false], ["panel", "#f6f9ff", "#fff8ec", 3.1], "#f4f6f8", ["cooler", "net", "pc"]),
  look(9, ["#d3e2ee", "#b5c9da", "none", "#3c6e9f"], ["#aeb8c2", "#a4aeb9", false], ["panel", "#ffffff", "#fdfbf4", 3.2], "#f4f6f8", ["server", "sky", "none"]),
  look(10, ["#e8ece9", "#cdd5d0", "none", "#7fa58d"], ["#c9b48e", "#c2ac85", false], ["panel", "#ffffff", "#fff8e8", 3.3], "#f4f6f8", ["none", "net", "none"]),
  // Invented years: green and repairable, then a dim room for the night shift, then warm clay and paper.
  look(11, ["#cddbb0", "#a8ba88", "wood", "#f3ecd4"], ["#b98a55", "#a67845", true], ["panel", "#fff3d6", "#fff0c8", 3.4], "#dfe8d2", ["planter", "tools", "kit"]),
  look(12, ["#3f6480", "#2f4d66", "none", "#8fd0d8"], ["#c9d2da", "#b4c0ca", false], ["ring", "#d8f4ff", "#c8dcf4", 2.6], "#dbe7ee", ["arm", "tide", "slate"]),
  look(13, ["#edc9a8", "#d1a47e", "#a5523c", "#fff3df"], ["#f0e4d0", "#d9b892", false], ["globe", "#fff0d8", "#ffe2b8", 3.6], "#f3e6d2", ["tree", "shelf", "notebook"]),
];

/** The look of a year. */
export const roomLook = (year: number): RoomLook =>
  ROOM_LOOKS.reduce((last, next) => (year >= next.year ? next : last), ROOM_LOOKS[0]);

/** Shape and metal of the object a reached goal leaves behind. */
export type TrophyShape = "cup" | "medal" | "globe" | "book" | "scales" | "obelisk";
export const TROPHY: Record<ChapterGoal, readonly [TrophyShape, string]> = {
  priority: ["obelisk", "#d9a441"],
  fresh: ["globe", "#3f6478"],
  verify: ["scales", "#d9a441"],
  rigor: ["medal", "#c8ccd0"],
  top: ["cup", "#6d9a58"],
  breadth: ["globe", "#b4532a"],
  school: ["obelisk", "#f3dc9a"],
  modern: ["medal", "#c8783c"],
  lead: ["cup", "#d9a441"],
  cited: ["book", "#7a2a26"],
  prize: ["medal", "#d9a441"],
};
