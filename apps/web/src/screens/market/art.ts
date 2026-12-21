import { mirrorGalvanometer } from "../../../../../packages/content/instruments";
import prism from "../../market-art/prism.png";
import coil from "../../market-art/coil.png";
import pile from "../../market-art/voltaic-pile.png";
import bridge from "../../market-art/wheatstone-bridge.png";
import galvanometer from "../../market-art/mirror-galvanometer.png";
import balance from "../../market-art/analytical-balance.png";

/** Hand-drawn market sprites (48 × 48 art, stored at 3× or 4×) by device model. */
export const illustrations: Partial<Record<number, string>> = {
  0: prism,
  1: coil,
  180001: pile,
  180002: balance,
  180003: bridge,
  180004: galvanometer,
  [mirrorGalvanometer]: galvanometer,
};
