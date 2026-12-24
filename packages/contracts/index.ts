export type Command = {
  type: string;
  q?: number;
  d?: number;
  i?: number;
  x?: number;
  y?: number;
  m?: number;
  /** Delegation length in weeks (1 to 520). */
  n?: number;
  invest?: 1 | 2;
  /** Delegation only: research plan with shares and expansion rules (B2–B3). */
  plan?: import("../engine/sciencePlan").SciencePlan;
};
export type Reading = { blind?: true; g: string; y: number; s: number; t: number };
export type Project = {
  prepDevice?: number;
  accessWeek?: number;
  setupPaid?: number;
  historic?:number;
  lessons?: number;
  discovery?: number;
  announced?:number;
  deposited?:number;
  software?:number;
  blind?: true;
  openAccess?: true;
  reservedUntil?: number;
  royalty?: number;
  scholarship?: number;
  rejectedAt?: number;
  authors?: number[];
  q: number;
  d: number;
  m: number;
  team: number[];
  effort: number;
  data: Reading[];
  status: string;
  due: number;
  j: number;
  revised: boolean;
  /** Edition 2: nearby field a joint paper also counts for (discipline index). */
  joint?: number;
  /** Campaigns: money spent on this project (setup, weekly runs, shared readings). */
  spent?: number;
  /** Research group ID owning this project (undefined = general institute). */
  groupId?: number;
};
export const starts = ["standard", "scholar", "investor", "university", "inventor", "rescue"] as const;
export type Start = (typeof starts)[number];
export type CareerLife = {
  start: Start;
  rival: number;
  wins: number;
  debt: number;
  response?: {week:number; kind:number; amount:number; accepted:boolean};
  invitation?: {kind: number; slot:number; person:number; due:number};
  lastRace?: {week:number; rival:number; ours:number; theirs:number; reward:number};
};
export type InstitutionPermissions = {
  hire: boolean;
  replace: boolean;
  expand: boolean;
  convertRoom: boolean;
  modernize: boolean;
  sellDevice: boolean;
  buildWing: boolean;
};

export type LabRoom = {
  /** Immutable room ID (1..4). */
  id: number;
  /** Discipline index assigned to this lab room (undefined = general). */
  field?: number;
  /** Assigned research group ID, if any. */
  groupId?: number;
  /** Week when room conversion completes. */
  convertingUntil?: number;
  /** Target discipline index while conversion is in progress. */
  pendingField?: number;
  /** Week when this room first became active with matching staff/project/device. */
  activatedAt?: number;
};

export type VacancyCause =
  | "growth"
  | "contract_end"
  | "offer_left"
  | "dismissed"
  | "retirement"
  | "focus_need";

export type VacancyRecord = {
  id: number;
  slot: number;
  role: "researcher" | "specialist" | "lead";
  field?: number;
  groupId?: number;
  openedWeek: number;
  cause: VacancyCause;
  recheckWeek: number;
  /** Closed by player dismissal or austerity — auto-manager must not reopen. */
  closed?: boolean;
};

export type DecisionReasonCode =
  | "approved"
  | "no_permission"
  | "advisory_only"
  | "insufficient_cash"
  | "reserve_protected"
  | "runway_protected"
  | "strategy_limit"
  | "no_candidate"
  | "no_vacancy"
  | "role_closed"
  | "successor_present"
  | "device_incompatible"
  | "device_not_needed"
  | "last_working_device"
  | "no_floor_space"
  | "cooldown_active"
  | "scientific_not_ready"
  | "construction_busy"
  | "staff_busy"
  | "group_cap_exceeded"
  | "locked_by_player"
  | "device_in_queue"
  | "already_active";

export type InstitutionDecisionCategory =
  | "hire"
  | "replace"
  | "train"
  | "device_buy"
  | "device_retrofit"
  | "device_sell"
  | "campus_expand"
  | "wing_build"
  | "room_convert"
  | "group_project"
  | "group_open";

export type InstitutionDecision = {
  week: number;
  category: InstitutionDecisionCategory;
  action: string;
  accepted: boolean;
  reason: DecisionReasonCode;
  detail: string;
  target?: number;
  groupId?: number;
  upfrontCost: number;
  weeklyDelta: number;
  protectedReserve: number;
  recheckWeek?: number;
};

export type InstitutionStats = {
  autoHires: number;
  replacements: number;
  successions: number;
  departures: number;
  retrofits: number;
  wingsBuilt: number;
  roomsConverted: number;
  groupProjectsStarted: number;
  parallelGroupWeeks: number;
};

export type InstitutionState = {
  version: 1;
  permissions: InstitutionPermissions;
  rooms: LabRoom[];
  vacancies: VacancyRecord[];
  nextVacancyId: number;
  recentDecisions: InstitutionDecision[];
  stats: InstitutionStats;
};

export type Lab = {
  /** Set while replaying commands logged before the later topics existed (see World.topicsStart). */
  earlierTopics?: true;
  institution?: InstitutionState;
  /** Scientific career state (B1–B5, B7): effort, plan, identity & maintenance. */
  science?: import("../engine/sciencePlan").ScienceState;
  technology?: true;
  history?:import("../engine/historical").HistoricalState;
  correspondence?:import("../engine/correspondence").CorrespondenceRecord[];
  groups?:import("../engine/groups").GroupState;
  competition?:number;
  life?: CareerLife;
  features?: import("../engine/features").FeatureStates;
  paidWork?: { slot: number; title: string; payment: number };
  management?: { starter: number; year: number; lastPurchase?: number };
  council?:import("../engine/council").Council;
  preprints?: number[];
  call?: { q:number; type:"basicCall"|"facilityCall"; approval?:number };
  fundedTopics?: number[];
  nextCall?: number;
  auditWeek?: number;
  safeUntil?: number;
  trust?: number;
  outreachUntil?: number;
  watching?: Record<number,string[]>;
  /** Permanent specialties brought in by hires in single-field careers. */
  openFields?: number[];
  multidisciplinary?: true;
  institute: Institute;
  // Edition 2: recent quality-weighted output, reassessed every calendar year.
  standing?: number;
  // Edition 2: number of research departments.
  fields?: number;
  id: number;
  cash: number;
  rep: number;
  staff: number[];
  soldDevices?: number;
  /** Second-hand offers bought this period, as "period/index". */
  usedPurchases?: string[];
  devices: {
    retrofit?: number;
    serial?: number;
    model: number;
    x: number;
    y: number;
    epoch: number;
    broken: boolean;
    /** Operations rules: 0 to 100, lower wears into failures and noise. */
    condition?: number;
    /** Operations rules: week of the last calibration, repair or delivery. */
    serviced?: number;
    standard?:number;
    compared?:number;
    comparison?:[number,number];
    warranty?:number;
    visits?:number;
  }[];
  /** Operations rules: proposals declined (far future) or postponed until a week. */
  shelved?: Record<number, number>;
  drafts?: Record<number, { m: number; d: number; t: number }>;
  projects: Project[];
  grants: number[];
  dead: boolean;
  ledger: [number, string, number][];
  /** Campaigns: grant applications as [week, fund, amount won (0 if denied)]. */
  applications?: [number, number, number][];
  inbox: News[];
  sub: boolean;
};
export type News = {
  id: number;
  t: number;
  arrival: number;
  source: number;
  kind: string;
  q: number;
  score: number;
};
export type Paper = {
  historic?:number;
  reused?:string[];
  openAccess?: true;
  authors?: number[];
  // Edition 2: first positive result on the question.
  priority?: true;
  t: number;
  a: number;
  q: number;
  j: number;
  p: number;
  groups: number;
  refs: string[];
  verification: boolean;
};
export type Timeline = {
  estimates: Record<number, number>;
  breakdowns: Record<number, number>;
  lowSince?: number;
};
export type Slot = {
  /** App version that wrote the save (absent in saves before 0.32). */
  version?: string;
  /** Set by the worker when the stored save cannot be read. */
  corrupt?: boolean;
  name: string;
  t: number;
  departments?: number[];
  science: boolean;
  papers: number;
  cash: number;
};
/** Names the player gives the institute and its founder; presentation only. */
export type Identity = { lab: string; founder: string };
export type World = {
  nextVisit?: number;
  environmentStart?: number;
  /** First log index where a refused grant reopens early. */
  grantRetryStart?: number;
  /** First log index where the retention features (packages/engine/features) apply. */
  renewalStart?: number;
  /** First log index where the topics from laterStart on (packages/content/future.ts) open. */
  topicsStart?: number;
  /** Inheritance from an earlier career, applied before the first week. */
  legacy?: import("../engine/features/legacy").Legacy;
  /** Operations rules: project pause, proposal shelving, device wear, staff morale and contracts. */
  operations?: 1;
  /** Career difficulty: 0 easy, 2 hard; absent means normal. */
  difficulty?: 0 | 2;
  // Edition 2: science-driven economy and report-driven content.
  edition?: 2;
  identity?: Identity;
  protocols?: true;
  departments?: number[];
  academy?: true;
  timeline?: Record<number, Timeline>;
  science?: true;
  campaign?: true;
  /** The player chose to go on after 2026; the career then ends in 2100. */
  future?: true;
  seed: string;
  human: number;
  t: number;
  labs: Lab[];
  papers: Paper[];
  seq: number;
  log: [number, Command][];
};
export type Scientist = {
  desk?: {x:number;y:number};
  waypoint?: {x:number;y:number};
  loyalty?: number;
  slot?: number;
  model?: number;
  progress?: number;
  id: number;
  specialty: number;
  fieldWeeks?: number[];
  fieldPoints?: number[];
  trait: number;
  skill: number;
  fame: number;
  weeks: number;
  papers: number;
  citations: number;
  training: number;
  awards: number;
  /** Operations rules: 0 to 100, defaults to 70. */
  motivation?: number;
  /** Operations rules: 0 to 100, defaults to 0. */
  fatigue?: number;
  /** Operations rules: week the contract ends. */
  contract?: number;
  /** Total productive weeks when the last counter-offer was paid. */
  counterAtWorkWeek?: number;
  /** Operations rules: a rival's offer and the week it lapses. */
  offer?: { lab: number; due: number };
};
export type Exchange = {
  host: number;
  person: number;
  sent: number;
  due: number;
  kind: "letter" | "meeting";
  q: number;
  outcome?: "accepted" | "declined" | "attended" | "presented";
};
export type Prize = {
  year: number;
  kind: number;
  lab: number;
  q: number;
  points: number;
  money: number;
  author?: number;
};
export type Institute = {
  wings?: number[];
  wingBuild?: { model: number; due: number };
  historical?: Record<number, Scientist>;
  posts?: Record<number, number>;
  level: number;
  construction?: number;
  generation: number;
  regularPosts?: number[];
  people: Scientist[];
  relations: number[];
  partners: number[];
  events: Exchange[];
  prizes: Prize[];
};
