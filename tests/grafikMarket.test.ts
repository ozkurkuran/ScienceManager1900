import { expect, test } from "vitest";
import { plain, projectId, seasonOf } from "../apps/web/src/screens/market/display";

test("Grafik device names drop circumflex letters without touching other letters", () => {
  expect(plain("Prizma tezgâhı")).toBe("Prizma tezgahı");
  expect(plain("Tarihî referans")).toBe("Tarihi referans");
  expect(plain("Yapay zekâ · İndüksiyon bobini")).toBe("Yapay zeka · İndüksiyon bobini");
});

test("catalogue season follows the game calendar", () => {
  expect(seasonOf(0)).toBe("Kış|Winter");
  expect(seasonOf(14)).toBe("İlkbahar|Spring");
  expect(seasonOf(27)).toBe("Yaz|Summer");
  expect(seasonOf(40)).toBe("Sonbahar|Autumn");
  expect(seasonOf(51)).toBe("Kış|Winter");
});

test("project codes are two-digit", () => {
  expect(projectId(0)).toBe("R-01");
  expect(projectId(11)).toBe("R-12");
});
