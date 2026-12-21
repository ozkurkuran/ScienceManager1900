/**
 * Institutional growth (two research groups, shared device queue, career milestones)
 * and limited-execution group delegation (Phase D · Sections 2 & 3).
 *
 * Guarantees:
 * - Unified pre-spend check: never counts expected grants/royalties as cash, protects 12-week burn,
 *   enforces group cap & institute device authorization (at most 1 purchase across 2 groups when limit=1).
 * - Recalculates sequential spending requests in the same week after each approval.
 * - Deterministic shared-device queue tie-breaker: earliest request week first, then lowest immutable groupId.
 * - Revocation / lead departure / emergency stop cancels only unapplied permissions; started work,
 *   incurred costs, drafts, and immutable past decision records are preserved.
 * - Opening/closing groups produces zero free staff, grants, or achievements.
 */
import type { Command, Lab } from "../contracts";
import { member } from "./academy";
import { active, burn, type View } from "./index";
import { staffAvailable } from "./floor";

export type GroupMode = "advisory" | "execute_permitted";
export type GroupPolicyId = "verification" | "fast_publish";

export type GroupPermissions = {
  topic: boolean;
  staff: boolean;
  spend: boolean;
  submit: boolean;
  device: boolean;
};

export type GroupDecisionRecord = {
  week: number;
  policy: GroupPolicyId;
  action: string;
  cost: number;
  q?: number;
};

export type ResearchGroup = {
  id: number;
  /** Immutable Scientist.id of the group lead. */
  leadId: number;
  policy: GroupPolicyId;
  mode: GroupMode;
  permissions: GroupPermissions;
  budgetCap: number;
  spent: number;
  lockedProjects: number[];
  lockedDevices: number[];
  active: boolean;
  createdWeek: number;
  closedWeek?: number;
  decisions: GroupDecisionRecord[];
};

export type DeviceReservation = {
  deviceIndex: number;
  groupId: number;
  requestedWeek: number;
  q?: number;
};

export type GroupState = {
  nextId: number;
  list: ResearchGroup[];
  queue: DeviceReservation[];
};

export type MilestoneId =
  | "founder"
  | "laboratory"
  | "research_group"
  | "institute"
  | "international_center";

export type InstitutionalMilestone = {
  id: MilestoneId;
  reached: boolean;
};

/** Fixed weekly coordination overhead per extra active group (beyond the first). */
export const GROUP_COORDINATION_OVERHEAD = 40;
export const MAX_RESEARCH_GROUPS = 2;

/**
 * Dynamic research group ceiling (K5 & B6):
 * - Small/medium labs (level 0–2): up to 2 groups.
 * - Level 3 Institute: scales with real staff (up to 4 groups at 4+ staff, 8 groups at 6+ staff).
 * Never grants free rooms or free staff; each extra group incurs real coordination overhead.
 */
export function maxResearchGroups(l: Lab): number {
  if (l.institute.level < 3) return MAX_RESEARCH_GROUPS;
  if (l.staff.length >= 6) return 8;
  if (l.staff.length >= 4) return 4;
  return MAX_RESEARCH_GROUPS;
}

export const EMPTY_PERMISSIONS: GroupPermissions = {
  topic: false,
  staff: false,
  spend: false,
  submit: false,
  device: false,
};

export function decodePermissions(mask: number): GroupPermissions {
  return {
    topic: !!(mask & 1),
    staff: !!(mask & 2),
    spend: !!(mask & 4),
    submit: !!(mask & 8),
    device: !!(mask & 16),
  };
}

export function encodePermissions(p: GroupPermissions): number {
  return (
    (p.topic ? 1 : 0) |
    (p.staff ? 2 : 0) |
    (p.spend ? 4 : 0) |
    (p.submit ? 8 : 0) |
    (p.device ? 16 : 0)
  );
}

/** Descriptive institutional milestones reflecting real institute activity (never forces project abandonment). */
export function institutionalMilestones(v: Pick<View, "lab">): InstitutionalMilestone[] {
  const l = v.lab;
  const activeGroups = (l.groups?.list ?? []).filter((g) => g.active).length;
  const level = l.institute?.level ?? 0;
  const partners = l.institute?.partners?.length ?? 0;
  return [
    { id: "founder", reached: true },
    {
      id: "laboratory",
      reached: l.staff.length >= 2 || l.devices.length >= 2 || level >= 1,
    },
    {
      id: "research_group",
      reached: activeGroups >= 1 || l.staff.length >= 3,
    },
    {
      id: "institute",
      reached: activeGroups >= 2 || level >= 2,
    },
    {
      id: "international_center",
      reached: partners >= 2 || level >= 3,
    },
  ];
}

export type SpendRequest = {
  groupId: number;
  amount: number;
  isDevicePurchase?: boolean;
  q?: number;
  deviceIndex?: number;
};

export type SpendDecision = {
  groupId: number;
  approved: boolean;
  reason?: string;
};

/**
 * Unified pre-spend budget check for one or more groups requesting spending in the same week.
 * Recalculates remaining cash, 12-week burn reserve, group cap, and institute device authorization
 * sequentially after each approval. Never counts expected grants or royalties as spendable cash.
 */
export function evaluateWeeklySpendBatch(
  lab: Lab,
  requests: readonly SpendRequest[],
  deviceAuthLimit: number,
  committedObligations = 0,
): SpendDecision[] {
  const reserve = 12 * burn(lab);
  let availableCash = lab.cash - committedObligations;
  let remainingDeviceAuth = Math.max(0, deviceAuthLimit);
  const groupRemaining = new Map<number, number>();
  const groupById = new Map<number, ResearchGroup>();
  for (const g of lab.groups?.list ?? []) {
    groupById.set(g.id, g);
    groupRemaining.set(g.id, Math.max(0, g.budgetCap - g.spent));
  }

  return requests.map((req) => {
    const g = groupById.get(req.groupId);
    if (!g || !g.active) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Grup etkin değil|Group is not active",
      };
    }
    if (g.mode !== "execute_permitted") {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Grup yalnız öneri modunda|Group is in advisory-only mode",
      };
    }
    if (req.q !== undefined && g.lockedProjects.includes(req.q)) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Proje oyuncu tarafından kilitli|Project is locked by the player",
      };
    }
    if (req.deviceIndex !== undefined && g.lockedDevices.includes(req.deviceIndex)) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Cihaz oyuncu tarafından kilitli|Device is locked by the player",
      };
    }
    if (!g.permissions.spend) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Harcama izni kapalı|Spending permission is disabled",
      };
    }
    if (req.isDevicePurchase) {
      if (!g.permissions.device) {
        return {
          groupId: req.groupId,
          approved: false,
          reason: "Cihaz alım izni kapalı|Device purchase permission is disabled",
        };
      }
      if (remainingDeviceAuth <= 0) {
        return {
          groupId: req.groupId,
          approved: false,
          reason: "Kurumun devir başına cihaz alım izni tükendi|Institute device authorization exhausted",
        };
      }
    }
    const gCap = groupRemaining.get(req.groupId) ?? 0;
    if (req.amount > gCap) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "Grup bütçe sınırı aşılıyor|Exceeds group budget cap",
      };
    }
    if (availableCash - req.amount < reserve) {
      return {
        groupId: req.groupId,
        approved: false,
        reason: "12 haftalık gider payı korunuyor — ödeme açığı riski|12-week expense reserve protected — shortfall risk",
      };
    }

    // Approved: deduct immediately so subsequent requests in the same week see updated limits.
    availableCash -= req.amount;
    groupRemaining.set(req.groupId, gCap - req.amount);
    if (req.isDevicePurchase) remainingDeviceAuth--;
    return { groupId: req.groupId, approved: true };
  });
}

export type QueueResolution = {
  deviceIndex: number;
  broken: boolean;
  holderGroupId: number | null;
  waiting: {
    groupId: number;
    requestedWeek: number;
    waitedWeeks: number;
    longWait: boolean;
  }[];
};

/**
 * Resolves shared-device reservations deterministically:
 * earliest `requestedWeek` first, then lowest immutable `groupId`.
 */
export function resolveDeviceQueue(lab: Lab, t: number): QueueResolution[] {
  const queue = lab.groups?.queue ?? [];
  const activeIds = new Set(
    (lab.groups?.list ?? []).filter((g) => g.active).map((g) => g.id),
  );
  const byDevice = new Map<number, DeviceReservation[]>();
  for (const r of queue) {
    if (!activeIds.has(r.groupId)) continue;
    if (!lab.devices[r.deviceIndex]) continue;
    const arr = byDevice.get(r.deviceIndex) ?? [];
    arr.push(r);
    byDevice.set(r.deviceIndex, arr);
  }

  return [...byDevice.entries()]
    .sort((a, z) => a[0] - z[0])
    .map(([deviceIndex, items]) => {
      const sorted = [...items].sort(
        (a, z) => a.requestedWeek - z.requestedWeek || a.groupId - z.groupId,
      );
      const broken = !!lab.devices[deviceIndex]?.broken;
      const holderGroupId = broken ? null : (sorted[0]?.groupId ?? null);
      const waitingList = broken ? sorted : sorted.slice(1);
      return {
        deviceIndex,
        broken,
        holderGroupId,
        waiting: waitingList.map((w) => {
          const waitedWeeks = Math.max(0, t - w.requestedWeek);
          return {
            groupId: w.groupId,
            requestedWeek: w.requestedWeek,
            waitedWeeks,
            longWait: waitedWeeks >= 4,
          };
        }),
      };
    });
}

/** Verifies no scientist is assigned as lead to two active groups simultaneously. */
export function hasDoubleAssignedLead(lab: Lab): boolean {
  const seen = new Set<number>();
  for (const g of lab.groups?.list ?? []) {
    if (!g.active) continue;
    if (seen.has(g.leadId)) return true;
    seen.add(g.leadId);
  }
  return false;
}

/** Preview shown before creating a new research group. */
export function previewOpenGroup(v: Pick<View, "lab">, leadSlot: number) {
  const l = v.lab;
  const activeGroups = (l.groups?.list ?? []).filter((g) => g.active).length;
  const freeStaffCount = l.staff.filter((s) => staffAvailable(l, s)).length;
  const addedOverhead = activeGroups >= 1 ? GROUP_COORDINATION_OVERHEAD : 0;
  const affectedProjects = l.projects
    .filter((p) => active(p) && p.team.includes(leadSlot))
    .map((p) => p.q);
  return {
    freeStaffCount,
    addedOverhead,
    affectedProjects,
    canOpen: activeGroups < maxResearchGroups(l) && l.staff.includes(leadSlot),
  };
}

/** Preview shown before closing/merging a research group. */
export function previewCloseGroup(v: Pick<View, "lab">, groupId: number) {
  const l = v.lab;
  const g = l.groups?.list.find((x) => x.id === groupId);
  const reservationsCleared = (l.groups?.queue ?? []).filter(
    (r) => r.groupId === groupId,
  ).length;
  const leadSlot = g
    ? l.staff.find((s) => member(l.institute, s).id === g.leadId)
    : undefined;
  const keptProjects =
    leadSlot !== undefined
      ? l.projects.filter((p) => active(p) && p.team.includes(leadSlot)).map((p) => p.q)
      : [];
  const keptStudents = g
    ? (l.council?.students ?? []).filter((s) => s.mentor === g.leadId).length
    : 0;
  return {
    reservationsCleared,
    keptProjects,
    keptStudents,
    draftsPreserved: Object.keys(l.drafts ?? {}).length,
  };
}

/**
 * Revokes all unapplied permissions on `lab` (emergency stop, handover end, lead departure,
 * or player revocation). Preserves started work, incurred costs, drafts, and immutable past decisions.
 */
export function revokeUnappliedPermissions(lab: Lab, groupId?: number) {
  if (!lab.groups) return;
  for (const g of lab.groups.list) {
    if (groupId !== undefined && g.id !== groupId) continue;
    g.mode = "advisory";
    g.permissions = { ...EMPTY_PERMISSIONS };
  }
}

/** Checks if a group's lead has departed/retired and revokes unapplied permissions if so. */
export function syncDepartedLeads(lab: Lab) {
  if (!lab.groups || !lab.institute) return;
  const activeIds = new Set(
    lab.staff.map((slot) => member(lab.institute, slot).id),
  );
  for (const g of lab.groups.list) {
    if (g.active && !activeIds.has(g.leadId)) {
      g.mode = "advisory";
      g.permissions = { ...EMPTY_PERMISSIONS };
    }
  }
}

/**
 * Validates the replayable `group` command:
 * - m = 0: open group (i = leadSlot, x = policy 0|1, y = budgetCap >= 0)
 * - m = 1: configure group (i = groupId, x = mode (0|1) | (policy << 1), y = permMask 0..31)
 * - m = 2: close group (i = groupId)
 * - m = 3: reserve shared device (i = groupId, d = deviceIndex, q = topic)
 * - m = 4: emergency revoke all groups
 */
export function groupValid(v: View, c: Command): boolean {
  if (!v.campaign || v.lab.id !== 0 || !Number.isInteger(c.m)) return false;
  const l = v.lab;
  const state = l.groups;
  const activeGroups = (state?.list ?? []).filter((g) => g.active);

  switch (c.m) {
    case 0: {
      if (
        activeGroups.length >= maxResearchGroups(l) ||
        !Number.isInteger(c.i) ||
        !l.staff.includes(c.i!) ||
        (c.x !== 0 && c.x !== 1) ||
        !Number.isInteger(c.y) ||
        c.y! < 0
      )
        return false;
      const leadId = member(l.institute, c.i!).id;
      return !activeGroups.some((g) => g.leadId === leadId);
    }
    case 1: {
      if (
        !Number.isInteger(c.i) ||
        !Number.isInteger(c.x) ||
        c.x! < 0 ||
        c.x! > 3 ||
        !Number.isInteger(c.y) ||
        c.y! < 0 ||
        c.y! > 31
      )
        return false;
      return activeGroups.some((g) => g.id === c.i);
    }
    case 2:
      return Number.isInteger(c.i) && activeGroups.some((g) => g.id === c.i);
    case 3:
      return (
        Number.isInteger(c.i) &&
        activeGroups.some((g) => g.id === c.i) &&
        Number.isInteger(c.d) &&
        !!l.devices[c.d!]
      );
    case 4:
      return activeGroups.length > 0;
    default:
      return false;
  }
}

/** Applies a validated `group` command. Zero RNG, zero free staff/grants/achievements. */
export function groupAction(l: Lab, t: number, c: Command) {
  const state = (l.groups ??= { nextId: 1, list: [], queue: [] });
  switch (c.m) {
    case 0: {
      const leadId = member(l.institute, c.i!).id;
      state.list.push({
        id: state.nextId++,
        leadId,
        policy: c.x === 1 ? "fast_publish" : "verification",
        mode: "advisory",
        permissions: { ...EMPTY_PERMISSIONS },
        budgetCap: c.y!,
        spent: 0,
        lockedProjects: [],
        lockedDevices: [],
        active: true,
        createdWeek: t,
        decisions: [],
      });
      break;
    }
    case 1: {
      const g = state.list.find((x) => x.id === c.i && x.active);
      if (!g) return;
      g.mode = (c.x! & 1) === 1 ? "execute_permitted" : "advisory";
      g.policy = (c.x! & 2) === 2 ? "fast_publish" : "verification";
      g.permissions = decodePermissions(c.y!);
      break;
    }
    case 2: {
      const g = state.list.find((x) => x.id === c.i && x.active);
      if (!g) return;
      g.active = false;
      g.closedWeek = t;
      g.mode = "advisory";
      g.permissions = { ...EMPTY_PERMISSIONS };
      state.queue = state.queue.filter((r) => r.groupId !== g.id);
      // K5: Transfer ongoing projects owned by the closed group to general institute management.
      for (const p of l.projects) {
        if (p.groupId === g.id) delete p.groupId;
      }
      if (l.institution) {
        for (const room of l.institution.rooms) {
          if (room.groupId === g.id) delete room.groupId;
        }
      }
      break;
    }
    case 3: {
      const exists = state.queue.some(
        (r) => r.groupId === c.i && r.deviceIndex === c.d,
      );
      if (!exists) {
        state.queue.push({
          deviceIndex: c.d!,
          groupId: c.i!,
          requestedWeek: t,
          ...(c.q !== undefined ? { q: c.q } : {}),
        });
      }
      break;
    }
    case 4:
      revokeUnappliedPermissions(l);
      break;
  }
}
