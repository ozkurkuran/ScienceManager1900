/**
 * 1900–2026 Institutional Management Engine (K1–K6).
 *
 * Single pure authority for:
 * - K1: Shared budget & permission checks with structured rejection reasons ("Neden alınmadı?")
 * - K2: Staff continuity, vacancy tracking, replacement & growth hiring (no 1915 cutoff)
 * - K3: Equipment lifecycle (continue vs retrofit vs shared access vs buy vs controlled sale)
 * - K4: Campus expansion to Level 3 Institute, special wings, and discipline lab rooms
 * - K5: Real weekly execution of independent research groups with shared-device queue
 * - K6: Institutional scale limits (per-project team, total staff, concurrent projects)
 *
 * Guarantees:
 * - Uses ONLY visible state (never peeks at hidden truth, future RNG, or unarrived rival papers).
 * - Never counts expected grants or royalties as spendable cash.
 * - Preserves 12-week burn reserve + strategy reserve + committed obligations.
 * - Deterministic, zero-RNG decision logic; all side effects pass through standard engine apply/book.
 */
import type {
  Command,
  DecisionReasonCode,
  InstitutionDecision,
  InstitutionDecisionCategory,
  InstitutionPermissions,
  InstitutionState,
  Lab,
  Paper,
  Project,
  VacancyCause,
  VacancyRecord,
} from "../contracts";
import { b, disciplines, fields, pilot } from "../content";
import { researchFacility } from "../content/routes";
import { baseModel } from "../content/technology";
import { fieldOf, grid, growthRequirements, MAX_INSTITUTE_LEVEL, member } from "./academy";
import { affinity } from "./affinity";
import {
  opportunities,
  PAYROLL_FLOOR_WEEKS,
  PAYROLL_GRACE_WEEKS,
  PAYROLL_RUNWAY_WEEKS,
  runwayWeeks,
  yearAt,
} from "./career";
import { candidates, fieldBonus, matchesField, profileFor, signingCost, vacantPost } from "./development";
import { policy } from "./economy";
import { breakRate, deviceCost, deviceSigma, fits, IDLE_DEVICE, IDLE_STAFF } from "./edition";
import { staffAvailable } from "./floor";
import {
  encodePermissions,
  GROUP_COORDINATION_OVERHEAD,
  MAX_RESEARCH_GROUPS,
  resolveDeviceQueue,
  type ResearchGroup,
} from "./groups";
import { equipmentReserve, GROWTH_MIN_AFFINITY, GROWTH_RUNWAY_WEEKS } from "./growth";
import { annualCost, projectValue } from "./management";
import { evidence } from "./math";
import { canSell, resaleValue } from "./resale";
import { researchScale } from "./strategy";
import {
  ageFactor,
  canShare,
  currentFor,
  isPreparation,
  prepIndex,
  readyFor,
  requirement,
  retrofitPrice,
  retrofitYears,
} from "./technology";
import { wingCost } from "./wings";
import { topicSetup } from "./society";
import { isDated } from "./career";
import { deficits, scienceState, type SciencePlan } from "./sciencePlan";
import { EXPANSION_SPACING, expansionReview } from "./careerMap";
import type { View } from "./index";

export const ROOM_CONVERSION_WEEKS = 4;
export const MAX_RECENT_DECISIONS = 24;

export const DEFAULT_INSTITUTION_PERMISSIONS: InstitutionPermissions = {
  hire: true,
  replace: true,
  expand: true,
  convertRoom: true,
  modernize: true,
  sellDevice: true,
  buildWing: true,
};

export function encodeInstitutionPermissions(p: InstitutionPermissions): number {
  return (
    (p.hire ? 1 : 0) |
    (p.replace ? 2 : 0) |
    (p.expand ? 4 : 0) |
    (p.convertRoom ? 8 : 0) |
    (p.modernize ? 16 : 0) |
    (p.sellDevice ? 32 : 0) |
    (p.buildWing ? 64 : 0)
  );
}

export function decodeInstitutionPermissions(mask: number): InstitutionPermissions {
  return {
    hire: !!(mask & 1),
    replace: !!(mask & 2),
    expand: !!(mask & 4),
    convertRoom: !!(mask & 8),
    modernize: !!(mask & 16),
    sellDevice: !!(mask & 32),
    buildWing: !!(mask & 64),
  };
}

/** Room capacity derived strictly from completed campus level: 1, 1, 2, 4. */
export function roomsForCampusLevel(level: number): number {
  if (level >= 3) return 4;
  if (level === 2) return 2;
  return 1;
}

/** Effective campus expansion ceiling for a strategy under K4 vs legacy saves. */
export function effectiveExpandCap(l: Lab, strategy: number): number {
  if (!l.institution) return policy.policies[strategy]?.expand ?? 0;
  // Prudent stays small (0); Balanced (1) and Growth (2) can reach Level 3 Institute.
  return strategy === 0 ? 0 : MAX_INSTITUTE_LEVEL;
}

/** Institutional scale limits separating per-project team, total staff, and parallel projects (K6). */
export function institutionalScale(l: Lab) {
  const base = researchScale(l);
  if (!l.institution) {
    return {
      teamLimit: base.teamLimit,
      grantFactor: base.grantFactor,
      maxStaff: 7,
      maxActiveProjects: 2,
      rooms: roomsForCampusLevel(l.institute.level),
    };
  }
  const rooms = roomsForCampusLevel(l.institute.level);
  const activeGroups = (l.groups?.list ?? []).filter((g) => g.active).length;
  const parallelCap =
    l.institute.level >= 3 && activeGroups > 2
      ? Math.min(8, Math.max(rooms, activeGroups))
      : 4;
  const maxActiveProjects = Math.max(
    2,
    Math.min(Math.max(rooms + (activeGroups >= 2 ? 1 : 0), activeGroups), Math.max(2, l.staff.length)),
  );
  return {
    teamLimit: base.teamLimit,
    grantFactor: base.grantFactor,
    maxStaff: Math.min(7, Math.max(2, rooms + 2)),
    maxActiveProjects: Math.min(parallelCap, maxActiveProjects),
    rooms,
  };
}

export function createInstitutionState(foundingField?: number): InstitutionState {
  return {
    version: 1,
    permissions: { ...DEFAULT_INSTITUTION_PERMISSIONS },
    rooms: [
      {
        id: 1,
        ...(foundingField !== undefined ? { field: foundingField } : {}),
      },
    ],
    vacancies: [],
    nextVacancyId: 1,
    recentDecisions: [],
    stats: {
      autoHires: 0,
      replacements: 0,
      successions: 0,
      departures: 0,
      retrofits: 0,
      wingsBuilt: 0,
      roomsConverted: 0,
      groupProjectsStarted: 0,
      parallelGroupWeeks: 0,
    },
  };
}

export function recordDecision(l: Lab, d: InstitutionDecision) {
  const inst = l.institution;
  if (!inst) return;
  inst.recentDecisions.push(d);
  if (inst.recentDecisions.length > MAX_RECENT_DECISIONS) {
    inst.recentDecisions.splice(0, inst.recentDecisions.length - MAX_RECENT_DECISIONS);
  }
}

/**
 * Syncs institutional rooms, conversions, and weekly parallel-group metrics.
 * Called once per week in advance() after academicWeek().
 */
export function syncInstitutionWeek(l: Lab, t: number) {
  const inst = l.institution;
  if (!inst) return;
  const targetRooms = roomsForCampusLevel(l.institute.level);
  while (inst.rooms.length < targetRooms) {
    inst.rooms.push({ id: inst.rooms.length + 1 });
  }
  for (const room of inst.rooms) {
    if (room.convertingUntil !== undefined && room.convertingUntil <= t) {
      room.field = room.pendingField;
      delete room.convertingUntil;
      delete room.pendingField;
      inst.stats.roomsConverted++;
    }
    if (room.field !== undefined && room.activatedAt === undefined) {
      const hasSpecialist = l.staff.some((slot) =>
        matchesField(member(l.institute, slot), room.field!),
      );
      const hasProject = l.projects.some(
        (p) =>
          (p.status === "active" || p.status === "published") &&
          fieldOf(p.q, true) === room.field,
      );
      if (hasSpecialist && hasProject) {
        room.activatedAt = t;
      }
    }
  }
  // Track weeks where 2+ distinct projects (or 2+ groups) actively advance in parallel
  const activeProjects = l.projects.filter((p) => p.status === "active");
  const distinctGroups = new Set(
    activeProjects.map((p) => p.groupId ?? 0),
  );
  if (activeProjects.length >= 2 && distinctGroups.size >= 2) {
    inst.stats.parallelGroupWeeks++;
  }
}

/** Called when a staff member departs (contract end, rival offer, or dismissal). */
export function onStaffDeparted(
  l: Lab,
  slot: number,
  cause: VacancyCause,
  t: number,
  field?: number,
) {
  const inst = l.institution;
  if (!inst) return;
  inst.stats.departures++;
  if (cause === "dismissed") {
    // Player closed or austerity cut: mark any existing vacancy closed and record closed marker
    const existing = inst.vacancies.find((v) => v.slot === slot);
    if (existing) {
      existing.closed = true;
      existing.cause = "dismissed";
    } else {
      inst.vacancies.push({
        id: inst.nextVacancyId++,
        slot,
        role: "researcher",
        field,
        openedWeek: t,
        cause: "dismissed",
        recheckWeek: t + 52,
        closed: true,
      });
    }
    return;
  }
  // Do not duplicate an open vacancy for the same slot
  if (inst.vacancies.some((v) => v.slot === slot && !v.closed)) return;
  inst.vacancies.push({
    id: inst.nextVacancyId++,
    slot,
    role: field !== undefined ? "specialist" : "researcher",
    field,
    openedWeek: t,
    cause,
    recheckWeek: t + 4,
  });
}

/** Called when an automatic successor takes over a post (no replacement hire needed). */
export function onSuccession(l: Lab, slot: number) {
  const inst = l.institution;
  if (!inst) return;
  inst.stats.successions++;
  inst.vacancies = inst.vacancies.filter((v) => v.slot !== slot || v.closed);
}

/**
 * Validates replayable `institution` command:
 * - m = 0: set institutional permissions (y = bitmask 0..127)
 * - m = 1: assign/convert lab room (i = roomId, d = fieldIndex or -1, x = groupId or 0)
 * - m = 2: close/reopen vacancy (i = vacancyId, x = 0 close | 1 reopen)
 */
export function institutionValid(v: View, c: Command): boolean {
  if (!v.campaign || v.lab.id !== 0 || !v.lab.institution || !Number.isInteger(c.m))
    return false;
  const inst = v.lab.institution;
  switch (c.m) {
    case 0:
      return Number.isInteger(c.y) && c.y! >= 0 && c.y! <= 127;
    case 1: {
      if (!Number.isInteger(c.i) || !Number.isInteger(c.d)) return false;
      const room = inst.rooms.find((r) => r.id === c.i);
      if (!room || room.convertingUntil !== undefined) return false;
      if (c.d! < -1 || c.d! >= disciplines.length) return false;
      if (c.d! >= 0 && v.lab.openFields && !v.lab.openFields.includes(c.d!))
        return false;
      if (c.x !== undefined && c.x !== 0) {
        const g = (v.lab.groups?.list ?? []).find((x) => x.id === c.x && x.active);
        if (!g) return false;
      }
      return true;
    }
    case 2:
      return (
        Number.isInteger(c.i) &&
        (c.x === 0 || c.x === 1) &&
        inst.vacancies.some((vac) => vac.id === c.i)
      );
    default:
      return false;
  }
}

/** Applies a validated `institution` command. Zero RNG, zero free resources. */
export function institutionAction(l: Lab, t: number, c: Command) {
  const inst = l.institution;
  if (!inst) return;
  switch (c.m) {
    case 0:
      inst.permissions = decodeInstitutionPermissions(c.y!);
      break;
    case 1: {
      const room = inst.rooms.find((r) => r.id === c.i);
      if (!room) return;
      if (c.x !== undefined) {
        room.groupId = c.x === 0 ? undefined : c.x;
      }
      const nextField = c.d === -1 ? undefined : c.d;
      if (nextField !== room.field) {
        room.pendingField = nextField;
        room.convertingUntil = t + ROOM_CONVERSION_WEEKS;
      }
      break;
    }
    case 2: {
      const vac = inst.vacancies.find((x) => x.id === c.i);
      if (vac) {
        vac.closed = c.x === 0;
        if (c.x === 1) vac.recheckWeek = t;
      }
      break;
    }
  }
}

// ---------- K1: Unified Shared Budget & Permission Gate ----------

export type BudgetContext = {
  availableCash: number;
  weeklyBurn: number;
  strategyReserve: number;
  remainingDeviceAuth: number;
  groupRemaining: Map<number, number>;
  strategy: number;
  week: number;
};

export function createBudgetContext(
  l: Lab,
  weeklyBurn: number,
  strategy: number,
  week: number,
  deviceAuthLimit: number,
  committedObligations = 0,
): BudgetContext {
  const groupRemaining = new Map<number, number>();
  for (const g of l.groups?.list ?? []) {
    if (g.active) groupRemaining.set(g.id, Math.max(0, g.budgetCap - g.spent));
  }
  return {
    availableCash: l.cash - committedObligations,
    weeklyBurn,
    strategyReserve: policy.policies[strategy]?.reserve ?? 222000,
    remainingDeviceAuth: Math.max(0, deviceAuthLimit),
    groupRemaining,
    strategy,
    week,
  };
}

export type ProposalRequest = {
  category: InstitutionDecisionCategory;
  action: string;
  permissionKey?: keyof InstitutionPermissions;
  groupId?: number;
  groupPerm?: "topic" | "staff" | "spend" | "submit" | "device";
  q?: number;
  deviceIndex?: number;
  target?: number;
  isDevicePurchase?: boolean;
  upfrontCost: number;
  weeklyDelta: number;
  minReserve?: number;
  recheckWeek?: number;
  detailOk: string;
};

export function approveProposal(
  l: Lab,
  ctx: BudgetContext,
  req: ProposalRequest,
): { approved: boolean; reason: DecisionReasonCode } {
  const inst = l.institution;
  const protectedReserve = Math.max(
    12 * (ctx.weeklyBurn + Math.max(0, req.weeklyDelta)),
    req.minReserve ?? 0,
  );

  const reject = (reason: DecisionReasonCode, detail: string) => {
    recordDecision(l, {
      week: ctx.week,
      category: req.category,
      action: req.action,
      accepted: false,
      reason,
      detail,
      target: req.target,
      groupId: req.groupId,
      upfrontCost: req.upfrontCost,
      weeklyDelta: req.weeklyDelta,
      protectedReserve,
      recheckWeek: req.recheckWeek ?? ctx.week + 4,
    });
    return { approved: false, reason };
  };

  if (inst && req.permissionKey && !inst.permissions[req.permissionKey]) {
    return reject(
      "no_permission",
      "Kurum yönetiminde bu işlem izni kapalı.|This action permission is disabled in institute management.",
    );
  }

  let group: ResearchGroup | undefined;
  if (req.groupId !== undefined) {
    group = (l.groups?.list ?? []).find((g) => g.id === req.groupId && g.active);
    if (!group) {
      return reject("no_permission", "Grup etkin değil.|Research group is not active.");
    }
    if (group.mode !== "execute_permitted") {
      return reject("advisory_only", "Grup yalnız öneri modunda.|Group is in advisory-only mode.");
    }
    if (req.q !== undefined && group.lockedProjects.includes(req.q)) {
      return reject("locked_by_player", "Proje oyuncu tarafından kilitli.|Project is locked by the player.");
    }
    if (req.deviceIndex !== undefined && group.lockedDevices.includes(req.deviceIndex)) {
      return reject("locked_by_player", "Cihaz oyuncu tarafından kilitli.|Device is locked by the player.");
    }
    if (req.groupPerm && !group.permissions[req.groupPerm]) {
      return reject("no_permission", "Grup yetkisi bu işleme kapalı.|Group permission is disabled for this action.");
    }
    if (req.upfrontCost > 0 && !group.permissions.spend) {
      return reject("no_permission", "Grubun harcama izni kapalı.|Group spending permission is disabled.");
    }
    const gCap = ctx.groupRemaining.get(req.groupId) ?? 0;
    if (req.upfrontCost > gCap) {
      return reject("group_cap_exceeded", "Grup bütçe sınırı aşılıyor.|Exceeds group budget cap.");
    }
  }

  if (req.isDevicePurchase) {
    if (ctx.remainingDeviceAuth <= 0) {
      return reject(
        "cooldown_active",
        "Cihaz alım izni yok veya 52 haftalık aralık dolmadı.|No device purchase authorization or 52-week interval not elapsed.",
      );
    }
  }

  if (ctx.availableCash < req.upfrontCost) {
    return reject(
      "insufficient_cash",
      "Peşin maliyet için nakit yetersiz.|Insufficient cash for upfront cost.",
    );
  }

  if (ctx.availableCash - req.upfrontCost < protectedReserve) {
    return reject(
      "reserve_protected",
      "Korunan rezerv ve 12 haftalık gider payı nedeniyle ertelendi.|Deferred to protect reserve and 12-week expense buffer.",
    );
  }

  // Approved: deduct immediately from shared budget context
  ctx.availableCash -= req.upfrontCost;
  ctx.weeklyBurn += req.weeklyDelta;
  if (req.isDevicePurchase) ctx.remainingDeviceAuth--;
  if (req.groupId !== undefined) {
    const prev = ctx.groupRemaining.get(req.groupId) ?? 0;
    ctx.groupRemaining.set(req.groupId, Math.max(0, prev - req.upfrontCost));
  }
  recordDecision(l, {
    week: ctx.week,
    category: req.category,
    action: req.action,
    accepted: true,
    reason: "approved",
    detail: req.detailOk,
    target: req.target,
    groupId: req.groupId,
    upfrontCost: req.upfrontCost,
    weeklyDelta: req.weeklyDelta,
    protectedReserve,
  });
  return { approved: true, reason: "approved" };
}

// ---------- K2: Staff Continuity & Growth Hiring ----------

function targetStaffCount(l: Lab, strategy: number): number {
  const scale = institutionalScale(l);
  if (strategy === 0) return Math.min(2, scale.maxStaff);
  if (strategy === 1) return Math.min(scale.maxStaff, Math.max(2, scale.rooms));
  return Math.min(scale.maxStaff, Math.max(2, scale.rooms));
}

export function evaluateStaffingProposal(
  v: View,
  actions: Command[],
  focus: number,
  strategy: number,
  ctx: BudgetContext,
  plan?: SciencePlan,
): Command | undefined {
  const l = v.lab;
  const inst = l.institution;
  if (!inst || !l.openFields) return undefined;

  const year = yearAt(v.t);
  const slot = vacantPost(l);
  if (slot === undefined) return undefined;

  const target = targetStaffCount(l, strategy);
  const openVacancy = inst.vacancies.find((vac) => !vac.closed && vac.recheckWeek <= v.t);
  const closedSlot = inst.vacancies.some((vac) => vac.slot === slot && vac.closed);

  // Need assessment:
  // 0) B2/B3 plan share or automatic expansion review
  const shareRows = plan?.shares?.length ? deficits(l, v.t, plan) : [];
  const unopenedShareField = shareRows.find((r) => !l.openFields!.includes(r.field))?.field;
  const behindShareField = shareRows[0]?.field;
  // 1) Focus discipline lacks any specialist on current staff
  const focusField = unopenedShareField ?? (focus > 0 ? focus - 1 : behindShareField);
  const focusNeedsSpecialist =
    focusField !== undefined &&
    !l.staff.some((s) => matchesField(member(l.institute, s), focusField));
  // 2) Replacement for a departed researcher (non-closed vacancy)
  const needsReplacement = !!openVacancy && inst.permissions.replace;
  // 3) Growth hiring for institutional capacity (Prudent stays lean at <=2, Balanced/Growth grow with campus/work)
  const needsGrowth =
    l.staff.length < target &&
    !closedSlot &&
    (l.staff.length === 1 ||
      l.devices.length >= l.staff.length ||
      l.openFields.length >= 2 ||
      l.institute.level >= 2);

  if (!focusNeedsSpecialist && !needsReplacement && !needsGrowth) return undefined;

  // Prevent hire-and-dismiss churn: wait 52 weeks after any dismissal/austerity cut
  if (inst.vacancies.some((vac) => vac.closed && v.t - vac.openedWeek < 52)) {
    return undefined;
  }

  // Financial runway check: prevent hire-and-dismiss churn
  const runway = runwayWeeks(l, v.t);
  const needStrictSolvent = !needsReplacement && !focusNeedsSpecialist;
  if (
    (v.t >= PAYROLL_GRACE_WEEKS &&
      (needStrictSolvent ? runway !== Infinity : runway < PAYROLL_RUNWAY_WEEKS)) ||
    (strategy === 0 && runway !== Infinity)
  ) {
    recordDecision(l, {
      week: v.t,
      category: needsReplacement ? "replace" : "hire",
      action: "recruit",
      accepted: false,
      reason: "runway_protected",
      detail:
        "Nakit akışı sürdürülebilir eşik altında olduğundan işe alım ertelendi.|Hiring deferred while cash flow trend is below sustainable threshold.",
      upfrontCost: 0,
      weeklyDelta: b.salary[slot - 1],
      protectedReserve: ctx.strategyReserve,
      recheckWeek: v.t + 12,
    });
    return undefined;
  }

  const salary = b.salary[slot - 1];
  // Scale required runway buffer: 156 weeks for growth (260 for Prudent),
  // 104 weeks for urgent replacement/focus specialist, always protecting strategy reserve.
  const runwayFactor =
    strategy === 0
      ? 260
      : needsReplacement || focusNeedsSpecialist
        ? 104
        : GROWTH_RUNWAY_WEEKS;
  const minReserve = Math.max(
    ctx.strategyReserve + (strategy === 0 ? 104 : 26) * (ctx.weeklyBurn + salary),
    runwayFactor * (ctx.weeklyBurn + salary),
  );

  // Candidate scoring
  const recruits = actions.filter((a) => a.type === "recruit");

  // B3: Automatic scientific expansion when plan.expand === 1 in free mode
  if (
    plan &&
    !plan.shares?.length &&
    plan.expand === 1 &&
    !focusNeedsSpecialist &&
    !needsReplacement
  ) {
    const ss = scienceState(l);
    const lastExp = ss.expansions.at(-1)?.t;
    if (
      (ss.lastReview === undefined || v.t - ss.lastReview >= 12) &&
      (lastExp === undefined || v.t - lastExp >= EXPANSION_SPACING)
    ) {
      ss.lastReview = v.t;
      const affordableRecruit = (a: Command) =>
        ctx.availableCash - signingCost(a.i!, a.d!) >= minReserve;
      const topExp = expansionReview(
        l,
        v.t,
        recruits,
        v.papers,
        plan.prefer,
        affordableRecruit,
      )[0];
      if (topExp?.command) {
        const expCost = signingCost(topExp.command.i!, topExp.command.d!);
        const check = approveProposal(l, ctx, {
          category: "hire",
          action: "recruit",
          permissionKey: "hire",
          target: topExp.command.d,
          upfrontCost: expCost,
          weeklyDelta: salary,
          minReserve,
          recheckWeek: v.t + 12,
          detailOk: `Otomatik bilimsel genişleme ile ${disciplines[topExp.field]} dalı açılıyor.|Opening ${disciplines[topExp.field]} via automatic scientific expansion.`,
        });
        if (check.approved) {
          ss.expansions.push({ t: v.t, field: topExp.field, reason: "review" });
          inst.stats.autoHires++;
          return topExp.command;
        }
      }
    }
  }

  const openCodes = l.openFields.map((f) => disciplines[f]);
  const desiredField = focusNeedsSpecialist
    ? focusField
    : openVacancy?.field;

  let bestRecruit: { c: Command; score: number; cost: number; fieldName: string } | undefined;
  for (const c of recruits) {
    const prof = profileFor(c.d!);
    if (!prof) continue;
    const cost = signingCost(c.i!, c.d!);
    const yearly = annualCost(cost, salary, IDLE_STAFF, 13);
    const profFields = prof.fields.map((code) => disciplines.indexOf(code)).filter((i) => i >= 0);

    // If a specific discipline is needed, prioritize candidates who have it
    const matchesDesired = desiredField !== undefined && profFields.includes(desiredField);
    const matchesOpen = profFields.some((f) => l.openFields!.includes(f));
    const maxAff = Math.max(
      ...prof.fields.flatMap((code) => openCodes.map((o) => affinity(o, code))),
    );

    // Respect plan.expand === 0: never open a new discipline when auto-expansion is disabled
    if (plan?.expand === 0 && !matchesOpen && !matchesDesired) continue;
    if (desiredField !== undefined && !matchesDesired && !needsGrowth) continue;
    if (!matchesDesired && !matchesOpen && maxAff < GROWTH_MIN_AFFINITY) continue;

    // Free management (focus === 0) values opening a nearby new discipline when already staffed
    const opensNew = profFields.some((f) => !l.openFields!.includes(f));
    let score = (prof.skill / 10 + maxAff) / Math.max(1, yearly / 10000);
    if (matchesDesired) score *= 4.0;
    else if (focus === 0 && opensNew && l.staff.length >= 2 && strategy >= 1) score *= 1.6;
    else if (matchesOpen) score *= 1.3;

    if (!bestRecruit || score > bestRecruit.score) {
      bestRecruit = { c, score, cost, fieldName: prof.fields[0] ?? "" };
    }
  }

  if (bestRecruit) {
    const check = approveProposal(l, ctx, {
      category: needsReplacement ? "replace" : "hire",
      action: "recruit",
      permissionKey: needsReplacement ? "replace" : "hire",
      target: bestRecruit.c.d,
      upfrontCost: bestRecruit.cost,
      weeklyDelta: salary,
      minReserve,
      recheckWeek: v.t + 12,
      detailOk: needsReplacement
        ? `Ayrılan kadro için uzman işe alındı (${bestRecruit.fieldName}).|Specialist recruited to fill vacant post (${bestRecruit.fieldName}).`
        : `Kurum kapasitesi ve araştırma hedefi için uzman işe alındı (${bestRecruit.fieldName}).|Specialist recruited for institutional capacity and research focus (${bestRecruit.fieldName}).`,
    });
    if (check.approved) {
      if (openVacancy) {
        inst.vacancies = inst.vacancies.filter((x) => x.id !== openVacancy.id);
        inst.stats.replacements++;
      } else {
        inst.stats.autoHires++;
      }
      return bestRecruit.c;
    }
    return undefined;
  }

  // Fallback to regular hire when no historical specialist is available in this year
  const regularHire = actions.find((a) => a.type === "hire" && a.i === slot);
  if (regularHire && (needsReplacement || (needsGrowth && l.staff.length < Math.min(target, 4)))) {
    const cost = salary * b.hireWeeks;
    const check = approveProposal(l, ctx, {
      category: needsReplacement ? "replace" : "hire",
      action: "hire",
      permissionKey: needsReplacement ? "replace" : "hire",
      target: slot,
      upfrontCost: cost,
      weeklyDelta: salary,
      minReserve,
      recheckWeek: v.t + 12,
      detailOk: needsReplacement
        ? "Uygun uzman adayı bulunmadığından standart araştırmacıyla kadro dolduruldu.|No specialist candidate available; filled vacant post with regular researcher."
        : "Paralel çalışma kapasitesi için araştırmacı işe alındı.|Researcher hired to support parallel research capacity.",
    });
    if (check.approved) {
      if (openVacancy) {
        inst.vacancies = inst.vacancies.filter((x) => x.id !== openVacancy.id);
        inst.stats.replacements++;
      } else {
        inst.stats.autoHires++;
      }
      return regularHire;
    }
    return undefined;
  }

  // Record explicit no_candidate reason so player sees why nobody was hired
  if (candidates(l, year).length === 0 || desiredField !== undefined) {
    if (openVacancy) openVacancy.recheckWeek = v.t + 12;
    recordDecision(l, {
      week: v.t,
      category: needsReplacement ? "replace" : "hire",
      action: "recruit",
      accepted: false,
      reason: "no_candidate",
      detail:
        "Bu dönemde hedef alan için uygun aday bulunamadı; 12 hafta sonra yeniden incelenecek.|No eligible candidate available for the target discipline in this period; will recheck in 12 weeks.",
      target: desiredField,
      upfrontCost: 0,
      weeklyDelta: 0,
      protectedReserve: minReserve,
      recheckWeek: v.t + 12,
    });
  }
  return undefined;
}

// ---------- K3: Equipment Lifecycle (Retrofit / Buy / Sell) ----------

const runsModel = (model: number, q: number) =>
  [0, 1].some((m) => fits(model, pilot[q].mode, pilot[q].key.slice(0, 3), m, q));

export function evaluateEquipmentProposal(
  v: View,
  actions: Command[],
  focus: number,
  strategy: number,
  investAllowed: boolean,
  ctx: BudgetContext,
  plan?: SciencePlan,
): Command | undefined {
  const l = v.lab;
  const inst = l.institution;
  if (!inst || !l.technology) return undefined;

  const year = yearAt(v.t);

  // 1. Retrofit / Modernization: compare 52-week benefit of retrofitting an aging idle device
  const retrofits = actions.filter((a) => a.type === "retrofit");
  if (retrofits.length && inst.permissions.modernize) {
    const started = new Set(l.projects.map((p) => p.q));
    const planFields = plan?.shares?.length
      ? new Set(plan.shares.map(([f]) => f))
      : undefined;
    const openTopics = v.available.filter(
      (q) =>
        !started.has(q) &&
        (planFields
          ? planFields.has(fieldOf(q, true))
          : !focus || fieldOf(q, true) === focus - 1),
    );
    for (const c of retrofits) {
      const z = l.devices[c.d!];
      if (!z || z.broken) continue;
      const gainYears = retrofitYears(z, year);
      const aging = ageFactor(z, year) >= 1.25;
      const unlocksTopic = openTopics.some(
        (q) =>
          runsModel(z.model, q) &&
          !currentFor(l, q, z) &&
          currentFor(l, q, { model: z.model, retrofit: (z.retrofit ?? 0) + gainYears }),
      );
      // Age alone is not enough — require real wear/failure pressure OR topic unlock
      if (!aging && !unlocksTopic) continue;
      if (!unlocksTopic && runwayWeeks(l, v.t) !== Infinity) continue;
      const price = retrofitPrice(l, z, year);
      const newCost = deviceCost(z.model, l, year);
      // Only retrofit if cheaper than buying new
      if (price >= newCost) continue;
      const check = approveProposal(l, ctx, {
        category: "device_retrofit",
        action: "retrofit",
        permissionKey: "modernize",
        target: z.model,
        deviceIndex: c.d,
        upfrontCost: price,
        weeklyDelta: 0,
        minReserve: ctx.strategyReserve + 52 * ctx.weeklyBurn,
        detailOk: unlocksTopic
          ? "Cihaz modernizasyonu yeni nesil konulara erişim sağladı.|Device retrofit unlocked newer-generation research topics."
          : "Yaşlanan cihazın arıza ve hassasiyet kaybı modernizasyonla azaltıldı.|Device retrofit reduced age-related failure and noise penalty.",
      });
      if (check.approved) {
        inst.stats.retrofits++;
        return c;
      }
    }
  }

  // 2. Strategic Device Purchase (even when another project is running, if we have free staff/rooms or blocked focus topics!)
  if (investAllowed && ctx.remainingDeviceAuth > 0 && inst.permissions.modernize && !l.council?.orders) {
    const freeSlots = grid(l) ** 2 - l.devices.length;
    if (freeSlots <= 0) {
      recordDecision(l, {
        week: v.t,
        category: "device_buy",
        action: "buy",
        accepted: false,
        reason: "no_floor_space",
        detail: "Yeni cihaz için boş laboratuvar alanı yok; önce genişleme veya satış gerekiyor.|No empty floor space for a new device; expansion or sale required first.",
        upfrontCost: 0,
        weeklyDelta: 0,
        protectedReserve: ctx.strategyReserve,
        recheckWeek: v.t + 8,
      });
      return undefined;
    }

    const started = new Set(l.projects.map((p) => p.q));
    const planFields = plan?.shares?.length
      ? new Set(plan.shares.map(([f]) => f))
      : undefined;
    const openTopics = v.available.filter(
      (q) =>
        !started.has(q) &&
        (planFields
          ? planFields.has(fieldOf(q, true))
          : !focus || fieldOf(q, true) === focus - 1),
    );
    const blocked = openTopics.filter((q) => {
      if (pilot[q].mode === 2 && canShare(l, q)) return false;
      return !l.devices.some((z) => !z.broken && runsModel(z.model, q) && readyFor(l, q, z));
    });
    const activeCount = l.projects.filter((p) => p.status === "active").length;
    const freeStaffCount = l.staff.filter((s) => staffAvailable(l, s)).length;
    const needParallelDevice =
      freeStaffCount > 0 &&
      activeCount >= 1 &&
      l.devices.filter((z) => !z.broken).length <= activeCount;

    if (blocked.length > 0 || needParallelDevice) {
      const buys = actions.filter((a) => a.type === "buy");
      const carryingReserve = equipmentReserve(l, year);
      let best: { c: Command; score: number; cost: number; unlocks: number } | undefined;
      for (const c of buys) {
        const model = c.i!;
        if (!needParallelDevice && l.devices.some((z) => z.model === model)) continue;
        const cost = deviceCost(model, l, year);
        const tco52 = annualCost(cost, 0, IDLE_DEVICE, 16, breakRate(l, model, v.t + 1));
        const unlocks = blocked.filter((q) => {
          const rule = requirement(l, q);
          if (rule?.access === "multi" && prepIndex(l, q) < 0) return isPreparation(model);
          return runsModel(model, q) && currentFor(l, q, { model });
        }).length;
        const parallelFit = needParallelDevice
          ? openTopics.filter((q) => runsModel(model, q) && currentFor(l, q, { model })).length
          : 0;
        const utility = unlocks * 3 + parallelFit;
        if (utility <= 0) continue;
        // Compare against shared facility cost: don't buy if only serving 1 shared topic when cash is tight
        const val =
          (utility * (1 / Math.max(0.1, deviceSigma(l, model)))) / Math.max(1, tco52);
        if (!best || val > best.score) {
          best = { c, score: val, cost, unlocks };
        }
      }
      if (best) {
        const runway = runwayWeeks(l, v.t);
        if (v.t >= PAYROLL_GRACE_WEEKS && runway < PAYROLL_RUNWAY_WEEKS) {
          recordDecision(l, {
            week: v.t,
            category: "device_buy",
            action: "buy",
            accepted: false,
            reason: "runway_protected",
            detail:
              "Nakit akışı 104 haftalık eşik altında olduğu için yeni cihaz alımı ertelendi.|Device purchase deferred while cash runway is below 104 weeks.",
            target: best.c.i,
            upfrontCost: best.cost,
            weeklyDelta: IDLE_DEVICE,
            protectedReserve: ctx.strategyReserve,
            recheckWeek: v.t + 12,
          });
          return undefined;
        }
        const minReserve =
          Math.max(ctx.strategyReserve, (strategy === 0 ? 52 : 26) * (ctx.weeklyBurn + IDLE_DEVICE)) +
          carryingReserve;
        const check = approveProposal(l, ctx, {
          category: "device_buy",
          action: "buy",
          permissionKey: "modernize",
          target: best.c.i,
          isDevicePurchase: true,
          upfrontCost: best.cost,
          weeklyDelta: IDLE_DEVICE,
          minReserve,
          recheckWeek: v.t + 8,
          detailOk:
            best.unlocks > 0
              ? `Hedef alanda bekleyen ${best.unlocks} konu için yeni nesil cihaz alındı.|Purchased new-generation equipment unlocking ${best.unlocks} waiting topics.`
              : "Paralel araştırma ekibi için ikinci çalışma cihazı alındı.|Purchased additional instrument to support parallel research teams.",
        });
        if (check.approved) return best.c;
      }
    }
  }

  // 3. Controlled Sale: never sell last working device or a device needed by active/draft/queued/focus topics
  if (inst.permissions.sellDevice) {
    const freeSlots = grid(l) ** 2 - l.devices.length;
    const runway = runwayWeeks(l, v.t);
    const pressed =
      (v.t >= PAYROLL_GRACE_WEEKS && runway < PAYROLL_RUNWAY_WEEKS) ||
      l.cash < PAYROLL_FLOOR_WEEKS * ctx.weeklyBurn;
    if (pressed || freeSlots <= 1) {
      const working = l.devices.filter((z) => !z.broken).length;
      const queuedDevices = new Set((l.groups?.queue ?? []).map((r) => r.deviceIndex));
      const openTopics = opportunities(v.t, v.papers, true, true, l.earlierTopics).filter(
        (q) =>
          l.openFields?.includes(fieldOf(q, true)) &&
          !l.projects.some((p) => p.q === q),
      );
      let bestSale: { d: number; value: number } | undefined;
      for (let d = 0; d < l.devices.length; d++) {
        if (!canSell(l, d) || queuedDevices.has(d)) continue;
        const z = l.devices[d];
        if (!z.broken && working <= 1) continue;
        const solelyNeeded = openTopics.some(
          (q) =>
            runsModel(z.model, q) &&
            currentFor(l, q, z) &&
            !l.devices.some(
              (o, od) => od !== d && !o.broken && runsModel(o.model, q) && currentFor(l, q, o),
            ),
        );
        if (solelyNeeded) continue;
        const value = resaleValue(l, d, v.t, v.papers);
        if (!bestSale || value > bestSale.value) bestSale = { d, value };
      }
      if (bestSale) {
        const check = approveProposal(l, ctx, {
          category: "device_sell",
          action: "sell",
          permissionKey: "sellDevice",
          deviceIndex: bestSale.d,
          target: l.devices[bestSale.d].model,
          upfrontCost: 0,
          weeklyDelta: -IDLE_DEVICE,
          minReserve: 0,
          detailOk: pressed
            ? "Nakit akışını korumak için kullanılmayan eski cihaz satıldı.|Sold unused obsolete device to protect cash runway."
            : "Yeni nesil donanıma yer açmak için kullanılmayan eski cihaz satıldı.|Sold unused obsolete device to free lab floor space.",
        });
        if (check.approved) return { type: "sell", d: bestSale.d };
      }
    }
  }

  return undefined;
}

// ---------- K4: Campus Expansion, Special Wings & Discipline Rooms ----------

export function evaluateCampusProposal(
  v: View,
  actions: Command[],
  focus: number,
  strategy: number,
  ctx: BudgetContext,
): Command | undefined {
  const l = v.lab;
  const inst = l.institution;
  if (!inst) return undefined;

  // 1. Campus expansion up to effectiveExpandCap (0 Prudent, 3 Balanced, 3 Growth)
  const cap = effectiveExpandCap(l, strategy);
  const req = growthRequirements(l);
  if (req && !l.institute.construction && !l.institute.wingBuild) {
    if (l.institute.level >= cap) {
      // Prudent stays small intentionally
    } else if (!req.scientificReady) {
      // Level 3 requires rep >= 12 and 3 published papers
    } else {
      const expandCmd = actions.find((a) => a.type === "expand");
      // Balanced requires persistent utilization pressure; Growth evaluates financeable near-term demand
      const published = l.projects.filter((p) => p.status === "published").length;
      const pressure =
        strategy === 2
          ? l.staff.length >= 2 ||
            (l.openFields?.length ?? 1) >= 2 ||
            l.devices.length >= 4 ||
            published >= 2
          : l.staff.length >= 2 ||
            (l.openFields?.length ?? 1) >= 2 ||
            l.devices.length >= Math.max(5, grid(l) ** 2 - 8) ||
            published >= 4;

      if (expandCmd && pressure && runwayWeeks(l, v.t) === Infinity) {
        const upkeepDelta = [65, 90, 120][l.institute.level] ?? 120;
        const minReserve =
          ctx.strategyReserve + (strategy === 2 ? 32 : 40) * (ctx.weeklyBurn + upkeepDelta);
        const check = approveProposal(l, ctx, {
          category: "campus_expand",
          action: "expand",
          permissionKey: "expand",
          target: l.institute.level + 1,
          upfrontCost: req.cost,
          weeklyDelta: upkeepDelta,
          minReserve,
          recheckWeek: v.t + 12,
          detailOk:
            l.institute.level + 1 === MAX_INSTITUTE_LEVEL
              ? "Kurum Enstitü aşamasına genişletiliyor (4 laboratuvar, 7×7 alan).|Expanding campus to Institute stage (4 laboratories, 7×7 floor)."
              : `Kampüs aşama ${l.institute.level + 2} inşaatı başlatıldı.|Started campus expansion to stage ${l.institute.level + 2}.`,
        });
        if (check.approved) return expandCmd;
      }
    }
  }

  // 2. Special Research Wings (buildWing) — when lab already owns a working facility device
  if (inst.permissions.buildWing && !l.institute.construction && !l.institute.wingBuild) {
    const wingActs = actions.filter((a) => a.type === "buildWing");
    if (wingActs.length) {
      const openTopics = v.available.filter(
        (q) => !l.projects.some((p) => p.q === q),
      );
      let bestWing: { c: Command; relevance: number; cost: number } | undefined;
      for (const c of wingActs) {
        const model = c.i!;
        const cost = wingCost(model);
        const relevance = openTopics.filter((q) => {
          const f = researchFacility(q);
          return f && f.model === model;
        }).length;
        const hasDevice = l.devices.some((z) => !z.broken && baseModel(z.model) === model);
        if (!hasDevice) continue;
        // Prefer wings with open topics, or any owned facility when well funded
        const score = relevance * 10 + (l.openFields?.length ?? 1);
        if (!bestWing || score > bestWing.relevance) {
          bestWing = { c, relevance: score, cost };
        }
      }
      if (bestWing && runwayWeeks(l, v.t) === Infinity) {
        const check = approveProposal(l, ctx, {
          category: "wing_build",
          action: "buildWing",
          permissionKey: "buildWing",
          target: bestWing.c.i,
          upfrontCost: bestWing.cost,
          weeklyDelta: 0,
          minReserve: ctx.strategyReserve + 52 * ctx.weeklyBurn,
          recheckWeek: v.t + 12,
          detailOk: "Sahip olunan tesis cihazı için özel araştırma kanadı inşaatı başlatıldı.|Started special research wing construction for owned facility.",
        });
        if (check.approved) {
          inst.stats.wingsBuilt++;
          return bestWing.c;
        }
      }
    }
  }

  // 3. Assign/convert unassigned lab rooms to newly opened disciplines (non-destructive)
  if (inst.permissions.convertRoom && l.openFields && l.openFields.length > 1) {
    const assignedFields = new Set(
      inst.rooms
        .flatMap((r) => [r.field, r.pendingField])
        .filter((f): f is number => f !== undefined),
    );
    const preferredOrder =
      focus > 0
        ? [focus - 1, ...l.openFields.filter((f) => f !== focus - 1)]
        : [...l.openFields];
    const unassignedField = preferredOrder.find((f) => !assignedFields.has(f));
    const emptyRoom = inst.rooms.find(
      (r) => r.field === undefined && r.convertingUntil === undefined,
    );
    if (unassignedField !== undefined && emptyRoom) {
      emptyRoom.pendingField = unassignedField;
      emptyRoom.convertingUntil = v.t + ROOM_CONVERSION_WEEKS;
      recordDecision(l, {
        week: v.t,
        category: "room_convert",
        action: "convertRoom",
        accepted: true,
        reason: "approved",
        detail: `${disciplines[unassignedField]} dalı için laboratuvar odası #${emptyRoom.id} hazırlanıyor.|Preparing laboratory room #${emptyRoom.id} for ${disciplines[unassignedField]}.`,
        target: unassignedField,
        upfrontCost: 0,
        weeklyDelta: 0,
        protectedReserve: 0,
      });
    }
  }

  return undefined;
}

// ---------- K5: Independent Research Groups Execution ----------

/**
 * Evaluates and returns commands for independent research groups in `"execute_permitted"` mode.
 * Also optionally organizes up to 2 groups during delegated expansion when campus has 2+ rooms & 2+ staff
 * (strictly respecting any player-configured groups and never overriding manual advisory mode).
 */
export function evaluateGroupExecution(
  v: View,
  actions: Command[],
  focus: number,
  strategy: number,
  ctx: BudgetContext,
  plan?: SciencePlan,
): Command[] {
  const l = v.lab;
  const inst = l.institution;
  if (!inst) return [];

  const scale = institutionalScale(l);
  const commands: Command[] = [];
  const usedStaff = new Set<number>(
    l.projects.filter((p) => p.status === "active").flatMap((p) => p.team),
  );
  const usedDevices = new Set<number>(
    l.projects.filter((p) => p.status === "active" && p.d >= 0).map((p) => p.d),
  );
  const usedTopics = new Set<number>(l.projects.map((p) => p.q));

  // Resolve shared device queue deterministically
  const queueRes = resolveDeviceQueue(l, v.t);
  const deviceHolder = new Map<number, number | null>();
  for (const q of queueRes) {
    deviceHolder.set(q.deviceIndex, q.holderGroupId);
  }

  const activeGroups = (l.groups?.list ?? []).filter((g) => g.active);

  // If no groups exist yet during a delegated growing career (level >= 2, >= 2 staff, Balanced/Growth),
  // emit replayable group commands so parallel multi-group execution runs through apply().
  if (
    activeGroups.length === 0 &&
    strategy >= 1 &&
    scale.rooms >= 2 &&
    l.staff.length >= 2 &&
    runwayWeeks(l, v.t) === Infinity &&
    ctx.availableCash > ctx.strategyReserve + 78 * (ctx.weeklyBurn + GROUP_COORDINATION_OVERHEAD)
  ) {
    const cap = Math.max(15000, Math.floor((ctx.availableCash - ctx.strategyReserve) / 4));
    const slotA = l.staff[0];
    const slotB = l.staff[1];
    const nextId = l.groups?.nextId ?? 1;
    const perms = encodePermissions({
      topic: true,
      staff: true,
      spend: true,
      submit: true,
      device: false,
    });
    commands.push(
      { type: "group", m: 0, i: slotA, x: 0, y: cap },
      { type: "group", m: 0, i: slotB, x: 1, y: cap },
      { type: "group", m: 1, i: nextId, x: 1, y: perms },
      { type: "group", m: 1, i: nextId + 1, x: 3, y: perms },
    );
    if (inst.rooms[0]) inst.rooms[0].groupId = nextId;
    if (inst.rooms[1]) inst.rooms[1].groupId = nextId + 1;
    recordDecision(l, {
      week: v.t,
      category: "group_open",
      action: "openGroups",
      accepted: true,
      reason: "approved",
      detail: "Çoklu laboratuvar kapasitesi için iki bağımsız araştırma grubu oluşturuldu.|Formed two independent research groups for multi-laboratory capacity.",
      upfrontCost: 0,
      weeklyDelta: GROUP_COORDINATION_OVERHEAD,
      protectedReserve: ctx.strategyReserve,
    });
    return commands;
  }

  const executableGroups = (l.groups?.list ?? [])
    .filter((g) => g.active && g.mode === "execute_permitted")
    .sort((a, z) => a.id - z.id);

  let activeProjectCount = l.projects.filter((p) => p.status === "active").length;

  for (const g of executableGroups) {
    const leadSlot = l.staff.find((s) => member(l.institute, s).id === g.leadId);
    if (leadSlot === undefined) continue;

    // 1. Check if this group owns an active project that is ready to submit
    const groupProj = l.projects.find(
      (p) => p.status === "active" && (p.groupId === g.id || p.team.includes(leadSlot)),
    );
    if (groupProj) {
      if (g.permissions.submit && !g.lockedProjects.includes(groupProj.q)) {
        const n = groupProj.data.length;
        const goal = pilot[groupProj.q].review;
        const ev = evidence(groupProj.data);
        const wantsSubmit =
          g.policy === "fast_publish"
            ? n >= goal
            : n >= goal && ((ev.strong && ev.groups >= 2) || n >= goal + 2 || ev.p < 0.1);
        if (wantsSubmit) {
          const j = g.policy === "fast_publish" ? 0 : ev.strong && n >= goal + 2 ? 2 : 1;
          const submitCmd = actions.find(
            (a) => a.type === "submit" && a.q === groupProj.q && a.i === j,
          );
          if (submitCmd) {
            commands.push(submitCmd);
            g.decisions.push({
              week: v.t,
              policy: g.policy,
              action: "submit",
              cost: 0,
              q: groupProj.q,
            });
            continue;
          }
        }
      }
      continue;
    }

    // 2. Otherwise, if group has topic+spend permissions and lead is free, open a distinct project!
    if (!g.permissions.topic || !g.permissions.spend) continue;
    if (activeProjectCount >= scale.maxActiveProjects) continue;
    if (usedStaff.has(leadSlot) || !staffAvailable(l, leadSlot)) continue;

    // Filter open actions: not already used, not locked, device not used or held by another group in queue
    const shareRows = plan?.shares?.length ? deficits(l, v.t, plan) : [];
    const allowedPlanFields = shareRows.length
      ? new Set(shareRows.map((r) => r.field))
      : undefined;
    let openOpts = actions.filter((a) => {
      if (a.type !== "open" || a.q === undefined || (a.m ?? 0) >= 2) return false;
      if (usedTopics.has(a.q) || g.lockedProjects.includes(a.q)) return false;
      if (allowedPlanFields && !allowedPlanFields.has(fieldOf(a.q, true))) return false;
      const d = a.d ?? -1;
      if (d >= 0) {
        if (usedDevices.has(d) || g.lockedDevices.includes(d)) return false;
        const holder = deviceHolder.get(d);
        if (holder !== undefined && holder !== g.id) return false;
      }
      return true;
    });

    if (shareRows.length > 0) {
      let chosen: Command[] = [];
      for (const row of shareRows) {
        chosen = openOpts.filter((a) => fieldOf(a.q!, true) === row.field);
        if (chosen.length || (plan?.hold === 1 && row.gap > 0)) break;
      }
      openOpts = chosen;
    }

    if (!openOpts.length) continue;

    // Choose best topic according to group policy, share deficit, & lead specialty / focus
    const year = yearAt(v.t);
    const leadPerson = member(l.institute, leadSlot);
    const scored = openOpts.map((c) => {
      const q = c.q!;
      const setup = topicSetup(true, q, isDated(l), year, l);
      const val = projectValue(q, setup);
      const fieldIdx = fieldOf(q, true);
      const deficitRank = shareRows.findIndex((r) => r.field === fieldIdx);
      const planMult =
        deficitRank >= 0 ? Math.max(1, 10 - deficitRank * 3) : 1;
      const specBonus = fieldBonus(leadPerson, fieldIdx) > 0 ? 1.4 : 1.0;
      const focusBonus = !shareRows.length && focus > 0 && fieldIdx === focus - 1 ? 1.5 : 1.0;
      const hasRivalPositive = v.papers.some(
        (r) => r.q === q && r.a !== l.id && r.p >= b.pre,
      );
      const policyMult =
        g.policy === "verification"
          ? hasRivalPositive
            ? 2.0
            : 1.0
          : 1.0 / Math.max(1, pilot[q].effort * pilot[q].review / 20);
      return { c, setup, score: val * planMult * specBonus * focusBonus * policyMult };
    });
    scored.sort((a, z) => z.score - a.score || a.c.q! - z.c.q!);

    const pick = scored[0];
    if (!pick) continue;

    const check = approveProposal(l, ctx, {
      category: "group_project",
      action: "open",
      groupId: g.id,
      groupPerm: "topic",
      q: pick.c.q,
      deviceIndex: (pick.c.d ?? -1) >= 0 ? pick.c.d : undefined,
      target: pick.c.q,
      upfrontCost: pick.setup + b.run,
      weeklyDelta: b.run,
      minReserve: 12 * (ctx.weeklyBurn + b.run),
      detailOk: `#G${g.id} grubu bağımsız araştırma projesi başlattı.|Group #G${g.id} opened an independent research project.`,
    });

    if (check.approved) {
      // Tag the command with the lead slot so the group's lead runs it!
      const cmd: Command = { ...pick.c, i: leadSlot };
      commands.push(cmd);
      usedStaff.add(leadSlot);
      if ((pick.c.d ?? -1) >= 0) usedDevices.add(pick.c.d!);
      usedTopics.add(pick.c.q!);
      activeProjectCount++;
      g.spent += pick.setup + b.run;
      g.decisions.push({
        week: v.t,
        policy: g.policy,
        action: "open",
        cost: pick.setup + b.run,
        q: pick.c.q,
      });
      inst.stats.groupProjectsStarted++;
    }
  }

  return commands;
}

/**
 * Pure read-only summary for UI screens (Campaign, Campus, AnnualReport) answering
 * "Neden alınmadı?", room allocations, vacancies, and active permissions without mutating state.
 */
export function institutionSummary(v: Pick<View, "lab" | "t">) {
  const inst = v.lab.institution;
  if (!inst) return null;
  const openVacancies = inst.vacancies.filter((x) => !x.closed);
  const closedVacancies = inst.vacancies.filter((x) => x.closed);
  const accepted = inst.recentDecisions.filter((d) => d.accepted);
  const rejected = inst.recentDecisions.filter((d) => !d.accepted);
  const lastRejection = rejected.at(-1) ?? null;
  return {
    permissions: inst.permissions,
    rooms: inst.rooms,
    openVacancies,
    closedVacancies,
    recentDecisions: [...inst.recentDecisions].reverse(),
    acceptedCount: accepted.length,
    rejectedCount: rejected.length,
    lastRejection,
    stats: inst.stats,
    scale: institutionalScale(v.lab),
  };
}
