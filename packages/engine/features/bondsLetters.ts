/**
 * Every letter of the game: who writes it, when, and what a reply does. The
 * words live in `apps/web/src/features/bonds/letters/`, keyed by the same id.
 * Each letter is sent at most once in a career.
 *
 * Rule for real people: only invented characters write, are quoted, feel
 * wronged, compete personally or die here. See `isInvented` in `bondsState.ts`.
 */
export type BondMedium = "letter" | "wire" | "phone" | "mail" | "note";
export type BondNeed =
  | "paper" | "noPaper" | "seat" | "theirs" | "clash" | "vacant" | "tired"
  | "first" | "y5" | "y10" | "y25" | "counter" | "prize" | "lost" | "grad" | "end";
export type BondAct =
  | "student" | "protege" | "elsewhere" | "keep" | "place" | "partner" | "rest"
  | "peace" | "leave" | "storm";
export interface BondOption {
  /** Cost in raw money units. */
  c?: number;
  /** Change of the writer's warmth. */
  w: number;
  /** Team motivation, reputation and the head's fatigue. */
  m?: number;
  rep?: number;
  tire?: number;
  /** Mark later letters can depend on. */
  f?: string;
  act?: BondAct;
}
export interface BondLetterSpec {
  id: string;
  by: BondWriter;
  m: BondMedium;
  /** First and last year it can arrive. */
  y: [number, number];
  /** Creates the writer: this is how the acquaintance begins. */
  intro?: true;
  need?: BondNeed;
  /** Mark the writer must carry, and for how many weeks. */
  after?: [string, number];
  not?: string;
  trait?: number;
  /** Allowed warmth. */
  warm?: [number, number];
  /** Years since the acquaintance began, and years since they left the lab. */
  age?: number;
  gone?: number;
  /** 1 = part of a person's story, 2 = due as soon as it applies. */
  pri?: 1 | 2;
  /** What arriving does by itself. */
  rep?: number;
  team?: number;
  o?: BondOption[];
}
export type BondWriter =
  | "teacher" | "youth1" | "youth2" | "youth3" | "youth4" | "maker" | "chess" | "reader"
  | "neighbour" | "printer" | "post" | "radio" | "citizen" | "operator" | "guard"
  | "historian" | "kin" | "school" | "keeper" | "analyst" | "caretaker"
  | "museum" | "editor" | "knitter" | "grandchild"
  /** People of the lab by their present state. */
  | "grad" | "kept" | "alum" | "rival" | "near" | "retired" | "ending";

const NO = -99, YES = 99;
const warm: [number, number] = [1, YES], cold: [number, number] = [NO, 0];
/** Letters go on to the end of a career that passed 2026. */
const END = 2100;
/** People outside the lab who write from the 1980s on; nobody new begins writing after 2040. */
const LAST_CONTACT = 2040;

export const bondLetters: BondLetterSpec[] = [
  // The founder's old teacher, 1900 to about 1912.
  { id: "tFirst", by: "teacher", m: "letter", y: [1900, 1912], intro: true, need: "paper", pri: 2 },
  { id: "tSlow", by: "teacher", m: "letter", y: [1900, 1912], intro: true, need: "noPaper", pri: 2 },
  { id: "tScale", by: "teacher", m: "letter", y: [1900, 1911], pri: 1, o: [{ w: 1, m: 4, f: "scale" }, { w: 1, rep: 1, f: "scale" }] },
  { id: "tLecture", by: "teacher", m: "letter", y: [1902, 1912], pri: 1, o: [{ c: 800, w: 2, tire: 10, f: "lecture" }, { w: 1 }, { w: -1 }] },
  { id: "tWalk", by: "teacher", m: "letter", y: [1900, 1912] },
  { id: "tHands", by: "teacher", m: "letter", y: [1904, 1914] },
  { id: "tEndSeen", by: "teacher", m: "letter", y: [1905, 1920], need: "end", after: ["lecture", 0], pri: 2, team: 5 },
  { id: "tEnd", by: "teacher", m: "letter", y: [1905, 1920], need: "end", not: "lecture", pri: 2 },
  // Four young people, a generation apart. Each may become a student.
  { id: "y1Ask", by: "youth1", m: "letter", y: [1901, 1925], intro: true, pri: 1, o: [{ c: 1500, w: 2, f: "in" }, { w: 1, f: "in" }, { w: 0, f: "wait" }] },
  { id: "y1Bench", by: "youth1", m: "letter", y: [1901, 1930], after: ["in", 35], not: "y1Fork", pri: 1 },
  { id: "y1Wait", by: "youth1", m: "letter", y: [1901, 1930], after: ["wait", 90], not: "y1Fork", pri: 1 },
  { id: "y1Fork", by: "youth1", m: "letter", y: [1902, 1932], after: ["y1Ask", 110], pri: 1, o: [{ c: 3000, w: 3, f: "uni" }, { w: 1, f: "uni" }, { w: 1, f: "job" }] },
  { id: "y1Ready", by: "youth1", m: "letter", y: [1904, 1938], after: ["uni", 130], need: "seat", pri: 1, o: [{ w: 2, act: "protege" }, { w: 0, act: "elsewhere" }, { w: -3, act: "elsewhere" }] },
  { id: "y1Job", by: "youth1", m: "letter", y: [1904, 1945], after: ["job", 200], pri: 1, team: 3 },
  { id: "y2Ask", by: "youth2", m: "letter", y: [1934, 1958], intro: true, pri: 1, o: [{ c: 600, w: 2, f: "in" }, { w: 2, m: -2, f: "in" }, { w: 0, f: "in" }] },
  { id: "y2Exam", by: "youth2", m: "wire", y: [1934, 1960], after: ["in", 45], pri: 1 },
  { id: "y2Ready", by: "youth2", m: "letter", y: [1936, 1968], after: ["y2Exam", 150], need: "seat", pri: 1, o: [{ w: 2, act: "protege" }, { w: 0, act: "elsewhere" }] },
  { id: "y3Ask", by: "youth3", m: "letter", y: [1964, 1988], intro: true, pri: 1, o: [{ c: 1500, w: 2, f: "in" }, { w: 1, f: "in" }, { w: 0, f: "in" }] },
  { id: "y3Bug", by: "youth3", m: "phone", y: [1964, 1992], after: ["in", 60], pri: 1 },
  { id: "y3Ready", by: "youth3", m: "letter", y: [1966, 1999], after: ["y3Bug", 120], need: "seat", pri: 1, o: [{ w: 2, act: "protege" }, { w: 0, act: "elsewhere" }] },
  { id: "y4Ask", by: "youth4", m: "mail", y: [1997, 2018], intro: true, pri: 1, o: [{ c: 400, w: 2, f: "in" }, { w: 1, rep: 1, f: "in" }, { w: 0, f: "in" }] },
  { id: "y4Fair", by: "youth4", m: "mail", y: [1997, 2022], after: ["in", 50], pri: 1 },
  { id: "y4Ready", by: "youth4", m: "mail", y: [1999, END], after: ["y4Fair", 140], need: "seat", pri: 1, o: [{ w: 2, act: "protege" }, { w: 0, act: "elsewhere" }] },
  // Students whose training has ended.
  { id: "gStay", by: "grad", m: "letter", y: [1900, 1949], need: "grad", pri: 2, o: [{ w: 2, act: "keep" }, { w: -2, act: "place" }, { w: 1, act: "place" }] },
  { id: "gLeave", by: "grad", m: "letter", y: [1900, 1935], need: "grad", pri: 2, o: [{ w: 2, act: "place" }, { w: -1, act: "keep" }] },
  { id: "gHome", by: "grad", m: "letter", y: [1946, 1990], need: "grad", pri: 2, o: [{ w: 2, act: "keep" }, { w: -1, act: "place" }] },
  { id: "gGo", by: "grad", m: "letter", y: [1930, 1995], need: "grad", pri: 2, o: [{ w: 2, act: "place" }, { w: -1, act: "keep" }] },
  { id: "gOpen", by: "grad", m: "mail", y: [1991, END], need: "grad", pri: 2, o: [{ w: 1, act: "keep" }, { w: 1, act: "place" }] },
  // Graduates who stayed.
  { id: "kOffer", by: "kept", m: "note", y: [1901, END], after: ["kept", 130], pri: 1, o: [{ w: 2, act: "leave" }, { c: 4000, w: 1, f: "raise" }, { w: -4, act: "storm" }] },
  { id: "kNight", by: "kept", m: "note", y: [1901, END], after: ["kept", 45] },
  // Former students and staff on good terms.
  { id: "aPost1", by: "alum", m: "letter", y: [1900, 1948], warm, pri: 1 },
  { id: "aPost2", by: "alum", m: "letter", y: [1900, 1962], warm, trait: 1, pri: 1 },
  { id: "aPost3", by: "alum", m: "letter", y: [1945, 1993], warm, pri: 1 },
  { id: "aPost4", by: "alum", m: "mail", y: [1994, END], warm, pri: 1 },
  { id: "aAdvice1", by: "alum", m: "letter", y: [1900, 1952], warm, gone: 1, pri: 1, o: [{ w: 1, f: "repeat" }, { w: 1, f: "print" }] },
  { id: "aRepeat1", by: "alum", m: "letter", y: [1900, 1956], after: ["repeat", 40], pri: 1, rep: 1 },
  { id: "aPrint1", by: "alum", m: "letter", y: [1900, 1956], after: ["print", 40], pri: 1, rep: 1 },
  { id: "aAdvice2", by: "alum", m: "phone", y: [1938, 1992], warm, gone: 1, pri: 1, o: [{ w: 1, f: "junior" }, { w: 1, f: "split" }] },
  { id: "aJunior", by: "alum", m: "letter", y: [1938, 1996], after: ["junior", 45], pri: 1 },
  { id: "aSplit", by: "alum", m: "letter", y: [1938, 1996], after: ["split", 45], pri: 1 },
  { id: "aAdvice3", by: "alum", m: "mail", y: [1994, END], warm, gone: 1, pri: 1, o: [{ w: 1, f: "open" }, { w: 1, f: "firm" }] },
  { id: "aOpen", by: "alum", m: "mail", y: [1994, END], after: ["open", 60], pri: 1, rep: 1 },
  { id: "aFirm", by: "alum", m: "mail", y: [1994, END], after: ["firm", 60], pri: 1 },
  { id: "aGift1", by: "alum", m: "letter", y: [1903, 1962], warm: [2, YES], need: "seat", gone: 3, pri: 1, o: [{ w: 1, act: "student" }, { w: -1 }] },
  { id: "aGift2", by: "alum", m: "letter", y: [1955, 2008], warm: [2, YES], need: "seat", gone: 3, pri: 1, o: [{ w: 1, act: "student" }, { w: -1 }] },
  { id: "aJoint1", by: "alum", m: "letter", y: [1902, 1956], warm: [2, YES], gone: 1, pri: 1, o: [{ c: 1500, w: 1, act: "partner", f: "joint" }, { w: 0 }] },
  { id: "aJoint2", by: "alum", m: "phone", y: [1950, 1993], warm: [2, YES], gone: 1, pri: 1, o: [{ c: 1500, w: 1, act: "partner", f: "joint" }, { w: 0 }] },
  { id: "aJoint3", by: "alum", m: "mail", y: [1994, END], warm: [2, YES], gone: 1, pri: 1, o: [{ c: 1500, w: 1, act: "partner", f: "joint" }, { w: 0 }] },
  { id: "aProofs", by: "alum", m: "letter", y: [1902, 1996], after: ["joint", 45], pri: 1, rep: 1 },
  { id: "aBook1", by: "alum", m: "letter", y: [1906, 1966], warm: [2, YES], gone: 5, pri: 1, rep: 1 },
  { id: "aBook2", by: "alum", m: "letter", y: [1960, END], warm: [2, YES], gone: 5, pri: 1, rep: 1 },
  { id: "aRefer", by: "alum", m: "letter", y: [1901, 1990], warm: [0, YES], pri: 1, o: [{ w: 2 }, { w: 1, f: "honest" }, { w: -2 }] },
  { id: "aHonest", by: "alum", m: "letter", y: [1901, 1993], after: ["honest", 35], pri: 1 },
  { id: "aBack", by: "alum", m: "letter", y: [1901, END], warm: [0, YES], need: "vacant", pri: 1, o: [{ w: 1, f: "welcome" }, { w: -1 }] },
  { id: "aChild", by: "alum", m: "letter", y: [1903, 1975], warm: [2, YES], gone: 2 },
  { id: "aPhoto", by: "alum", m: "letter", y: [1925, 2005], warm, gone: 7 },
  { id: "aWire", by: "alum", m: "wire", y: [1902, 1958], warm, gone: 3 },
  { id: "aNight", by: "alum", m: "phone", y: [1950, 1990], warm, gone: 1 },
  { id: "aClass", by: "alum", m: "letter", y: [1915, END], warm, gone: 2 },
  { id: "aRetire1", by: "retired", m: "letter", y: [1925, 1978], warm: [0, YES], pri: 1 },
  { id: "aRetire2", by: "retired", m: "letter", y: [1960, END], warm: [0, YES], pri: 1 },
  { id: "oOne", by: "ending", m: "letter", y: [1900, 1955], warm: [0, YES], need: "end", pri: 2 },
  { id: "oTwo", by: "ending", m: "letter", y: [1935, 1992], warm: [0, YES], need: "end", pri: 2 },
  { id: "oThree", by: "ending", m: "mail", y: [1993, END], warm: [0, YES], need: "end", pri: 2 },
  { id: "oCold", by: "ending", m: "letter", y: [1900, END], warm: [NO, -1], need: "end", pri: 2 },
  // Those who compete with the lab.
  { id: "hCold1", by: "rival", m: "letter", y: [1900, END], warm: cold, after: ["dismissed", 8], pri: 1 },
  { id: "hCold2", by: "rival", m: "letter", y: [1900, END], warm: cold, after: ["offer", 8], pri: 1 },
  { id: "hCold3", by: "rival", m: "letter", y: [1900, END], warm: cold, after: ["placed", 8], pri: 1 },
  { id: "hPaper1", by: "rival", m: "letter", y: [1900, 1965], warm: cold, need: "theirs", pri: 1, o: [{ w: 2 }, { w: -1, m: 2 }] },
  { id: "hPaper2", by: "rival", m: "letter", y: [1940, END], warm: cold, need: "theirs", pri: 1, o: [{ c: 800, w: 2 }, { w: -1, m: 2 }] },
  { id: "hClash", by: "rival", m: "letter", y: [1901, END], need: "clash", pri: 1, o: [{ w: 3, rep: 1 }, { w: -2 }] },
  { id: "hPeace", by: "rival", m: "letter", y: [1902, END], warm, not: "friendly", age: 2, pri: 1, o: [{ w: 1, act: "peace" }, { w: -3 }] },
  { id: "hHard", by: "rival", m: "letter", y: [1902, END], warm: [NO, -3], age: 2, pri: 1 },
  { id: "hFriend1", by: "rival", m: "letter", y: [1901, 1970], warm, after: ["friendly", 60], need: "theirs", pri: 1, o: [{ w: 1, rep: 1 }, { w: 1, m: 3 }] },
  { id: "hFriend2", by: "rival", m: "mail", y: [1994, END], warm, after: ["friendly", 60], need: "theirs", pri: 1 },
  { id: "hLate", by: "rival", m: "letter", y: [1920, END], warm: [NO, 0], age: 25, pri: 1 },
  // Notes from invented members of the present team.
  { id: "nFirst", by: "near", m: "note", y: [1900, END], need: "first", pri: 1 },
  { id: "nFive", by: "near", m: "note", y: [1900, END], need: "y5", pri: 1 },
  { id: "nTen", by: "near", m: "note", y: [1900, END], need: "y10", pri: 1 },
  { id: "nQuarter", by: "near", m: "note", y: [1900, END], need: "y25", pri: 2 },
  { id: "nTired", by: "near", m: "note", y: [1900, END], need: "tired", pri: 1, o: [{ w: 2, act: "rest" }, { w: -1 }] },
  { id: "nCounter", by: "near", m: "note", y: [1900, END], need: "counter", pri: 1 },
  { id: "nPrize", by: "near", m: "note", y: [1900, END], need: "prize", pri: 1 },
  // Acquaintances outside the lab.
  { id: "mGlass", by: "maker", m: "letter", y: [1901, 1935], intro: true },
  { id: "mPump", by: "maker", m: "letter", y: [1902, 1940], after: ["mGlass", 60], o: [{ c: 500, w: 2, m: 4 }, { w: 0 }] },
  { id: "mBill", by: "maker", m: "letter", y: [1902, 1944], after: ["mGlass", 100] },
  { id: "mTools", by: "maker", m: "letter", y: [1912, 1955], age: 12 },
  { id: "cOpen", by: "chess", m: "letter", y: [1901, 1930], intro: true, o: [{ w: 2, f: "play" }, { w: 0 }] },
  { id: "cKnight", by: "chess", m: "letter", y: [1902, 1935], after: ["play", 50] },
  { id: "cCensor", by: "chess", m: "wire", y: [1914, 1919], after: ["play", 20] },
  { id: "cQueen", by: "chess", m: "letter", y: [1906, 1945], after: ["cKnight", 200] },
  { id: "cDraw", by: "chess", m: "letter", y: [1910, 1950], after: ["cQueen", 200], o: [{ w: 2 }, { w: 1 }] },
  { id: "cEnd", by: "chess", m: "letter", y: [1912, 1965], after: ["cDraw", 0], need: "end", pri: 2 },
  { id: "rAsk", by: "reader", m: "letter", y: [1901, 1938], intro: true, o: [{ w: 2, rep: 1 }, { c: 500, w: 2, m: 2 }, { w: -1 }] },
  { id: "rClass", by: "reader", m: "letter", y: [1902, 1940], after: ["rAsk", 45] },
  { id: "rGrown", by: "reader", m: "letter", y: [1914, 1958], age: 12 },
  { id: "bSmell", by: "neighbour", m: "letter", y: [1900, 1948], intro: true, o: [{ c: 300, w: 2 }, { w: 1, m: -1 }] },
  { id: "bQuiet", by: "neighbour", m: "letter", y: [1901, 1950], after: ["bSmell", 80] },
  { id: "pGraph", by: "printer", m: "letter", y: [1901, 1966], intro: true, need: "paper" },
  { id: "pTwice", by: "post", m: "letter", y: [1906, 1955], intro: true },
  { id: "jRadio", by: "radio", m: "phone", y: [1934, 1985], intro: true, o: [{ w: 1, rep: 2, tire: 8, f: "air" }, { w: 1, m: 3, f: "air" }, { w: 0 }] },
  { id: "jHeard", by: "radio", m: "letter", y: [1934, 1987], after: ["air", 30] },
  { id: "zNight", by: "citizen", m: "letter", y: [1945, 1996], intro: true, need: "paper" },
  { id: "xCards", by: "operator", m: "note", y: [1961, 1984], intro: true },
  { id: "xDark", by: "operator", m: "letter", y: [1970, 1996], after: ["xCards", 250] },
  { id: "dLamp", by: "guard", m: "note", y: [1930, 1994], intro: true },
  { id: "dKeys", by: "guard", m: "note", y: [1938, 2010], after: ["dLamp", 350] },
  { id: "qAsk", by: "historian", m: "letter", y: [1974, 2015], intro: true, o: [{ w: 2, rep: 1 }, { w: 0 }] },
  { id: "qRing", by: "historian", m: "letter", y: [1975, 2018], after: ["qAsk", 60] },
  { id: "qBook", by: "historian", m: "mail", y: [1994, 2024], after: ["qRing", 120], rep: 1 },
  { id: "eAttic", by: "kin", m: "letter", y: [1945, 2012], intro: true, need: "lost" },
  { id: "eBox", by: "kin", m: "letter", y: [1946, 2016], after: ["eAttic", 40], o: [{ w: 1 }, { w: 1, m: 2, rep: 1 }] },
  { id: "sAsk", by: "school", m: "mail", y: [1997, 2020], intro: true, o: [{ w: 1, rep: 1 }, { w: 1, m: 2 }] },
  { id: "sSun", by: "school", m: "mail", y: [1998, 2024], after: ["sAsk", 50] },
  { id: "fSnow", by: "keeper", m: "letter", y: [1948, 1990], intro: true },
  { id: "fCoffee", by: "keeper", m: "letter", y: [1949, 1994], after: ["fSnow", 60], o: [{ c: 300, w: 2 }, { w: 1 }] },
  { id: "fLast", by: "keeper", m: "letter", y: [1958, 2004], after: ["fCoffee", 250] },
  { id: "vNotes", by: "analyst", m: "mail", y: [2003, LAST_CONTACT], intro: true, need: "paper" },
  { id: "vRaw", by: "analyst", m: "mail", y: [2006, END], after: ["vNotes", 70], o: [{ w: 1, rep: 1 }, { c: 400, w: 2, rep: 1 }] },
  { id: "uAsk", by: "museum", m: "letter", y: [1986, LAST_CONTACT], intro: true, o: [{ w: 1, rep: 1 }, { w: 1, m: 2 }] },
  { id: "uShow", by: "museum", m: "mail", y: [1994, END], after: ["uAsk", 60] },
  { id: "wPage", by: "editor", m: "mail", y: [2006, LAST_CONTACT], intro: true },
  { id: "wDoor", by: "editor", m: "mail", y: [2008, END], after: ["wPage", 150] },
  { id: "kScarf", by: "knitter", m: "letter", y: [2009, LAST_CONTACT], intro: true, need: "paper" },
  { id: "gJam", by: "grandchild", m: "mail", y: [1997, LAST_CONTACT], intro: true },
  { id: "vPlants", by: "caretaker", m: "mail", y: [2020, 2021], intro: true },
  { id: "vModel", by: "analyst", m: "mail", y: [2023, END], after: ["vNotes", 60] },
];
export const bondLetter = (id: string) => bondLetters.find((x) => x.id === id)!;
