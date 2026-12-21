import { splitRoute } from "../../routeQuery";

export const boards = {
  Main: ["/", "/labs"],
  GelenKutusu: ["/inbox"],
  Arastirma: ["/research", "/research/proposals", "/research/new", "/council"],
  Proje: [],
  Bina: ["/campus"],
  Personel: ["/scientists", "/staff", "/staff/hiring"],
  CihazPazari: ["/devices/market"],
  Atolye: ["/devices/workshop"],
  Finans: ["/finance", "/finance/budget", "/finance/funds"],
  Yayinlar: ["/publications", "/knowledge", "/literature"],
  Dunya: ["/rivals", "/congress", "/network"],
  Kariyer: ["/career", "/reports", "/goals", "/honors"],
  Ayarlar: ["/system", "/system/settings"],
  Gelecek: ["/future"],
  AnaMenu: ["/start", "/new"],
} as const;
export type Board = keyof typeof boards;

/**
 * Device and building pages share one sub-tab row in Grafik (CZ_A): the market,
 * the workshop, the device inventory and the building. Labels are `TR|EN`.
 */
export const DEVICE_SECTIONS = [
  ["/devices/market", "Bilimsel aletler|Scientific instruments"],
  ["/devices/workshop", "Atölye ve bakım|Workshop and upkeep"],
  ["/labs", "Cihaz envanteri|Device inventory"],
  ["/campus", "Bina ve genişleme|Building and expansion"],
] as const;
export const isDeviceSection = (route: string) => DEVICE_SECTIONS.some(([to]) => to === route);
export function boardFor(raw: string): Board | "Panel" {
  const route = splitRoute(raw).path;
  if (/^\/research\/\d+$/.test(route)) return "Proje";
  if (/^\/research\/new\/\d+$/.test(route)) return "Arastirma";
  return (
    (Object.keys(boards) as Board[]).find((b) =>
      (boards[b] as readonly string[]).includes(route),
    ) ?? "Panel"
  );
}
