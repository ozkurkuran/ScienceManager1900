import {
  Award,
  BookMarked,
  CircleHelp,
  FileBarChart,
  FilePlus,
  FlaskRound,
  Globe,
  Hammer,
  HandCoins,
  History,
  House,
  Library,
  NotebookPen,
  Presentation,
  Save,
  ScrollText,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";
import { shortcuts } from "./Appearance";

// One icon per menu destination; tab-bar shortcuts keep their own icons.
const extra: Record<string, LucideIcon> = {
  "/finance/funds": HandCoins,
  "/devices/workshop": Hammer,
  "/research/proposals": Lightbulb,
  "/research/new": FlaskRound,
  "/congress": Presentation,
  "/network": Globe,
  "/honors": Award,
  "/knowledge": Library,
  "/career": ScrollText,
  "/reports": FileBarChart,
  "/start": House,
  "/system": Save,
  "/new": FilePlus,
  "/system/help": CircleHelp,
  "/system/manual": BookMarked,
  "/changelog": History,
};
export function menuIcon(to: string): LucideIcon {
  const known = shortcuts[to as keyof typeof shortcuts];
  return known ? known[2] : (extra[to] ?? NotebookPen);
}
