import type { ManualContent } from "./types";

export const enManual: ManualContent = {
  title: "Detailed User Manual",
  subtitle:
    "Every system, algorithm, calculation formula, and 'what happens if...' effect inside ScienceManager1900.",
  searchPlaceholder: "Search manual (e.g. evidence, review, salary, calibration, levy)...",
  allCategories: "All",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  noResults: "No manual section matches your search.",
  formulaLabel: "Calculation / Formula",
  effectsLabel: "What happens if...",
  tocLabel: "Jump to section",
  sectionCountLabel: "{s} sections · {n} topics",
  note:
    "All formulas are derived directly from the live engine constants. The game UI expresses evidence and probabilities qualitatively; these exact numbers explain the mechanics transparently behind your decisions.",
  sections: [
    {
      id: "basics",
      title: "1. Core Loop, Time and Difficulty",
      summary:
        "Career span (1900–2026), weekly progression, difficulty multipliers, and endgame conditions.",
      items: [
        {
          heading: "Weekly simulation and calendar",
          body:
            "The game runs week by week. Each turn or clock tick advances week (t) by one. Research progress, device wear, staff fatigue, contract timers, salaries, and peer-review decisions all resolve at the end of the week.",
          formula: "date(t) = 1900-01-01 + t × 7 days  |  final week = last week of 2026 (2100 if you choose to go on)",
          effects: [
            "While paused (Space), you can inspect proposals and save drafts with zero cost or risk.",
            "Weekly expenses are deducted automatically; saving a draft does not launch a project or spend cash.",
            "With auto-pause enabled, device breakdowns, timed decisions, rival publications, and cash shortages pause the clock automatically.",
          ],
        },
        {
          heading: "Career difficulty levels",
          body:
            "Difficulty affects only the player institute; rivals always play under Normal rules.",
          formula:
            "Easy: cash 1.50× · grant 1.15× · failure 0.75× | Normal: 1.00× | Hard: cash 0.75× · grant 0.85× · failure 1.25× (grant cap 0.95)",
          effects: [
            "On Hard, starting cash is tighter; securing an early grant and avoiding idle devices or staff is essential.",
            "On Easy, breakdown rates are lower and cash lasts longer—great for learning the experimental systems.",
          ],
        },
        {
          heading: "Overall career score",
          body:
            "The endgame rating combines five weighted components.",
          formula: "score = round((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
          effects: [
            "Accuracy and reliability (a) carry the highest weight; avoiding weak or wrong papers boosts your score the most.",
            "Reputation/standing (r), usefulness/impact (u), discovery/breadth (d), and novelty/priority (n) round out the rating.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "2. Research, Readings and Bayesian Evidence",
      summary:
        "How long a reading takes, protocol trade-offs, error groups, and how evidence pools together.",
      items: [
        {
          heading: "Reading workload (Weibull threshold)",
          body:
            "Each new reading has a deterministic yet varied workload threshold scaled by topic effort and a fixed shape parameter.",
          formula:
            "threshold = max(1, round(1850 × effort × (-ln(1 - u))^(1/2)))   [median ≈ 1850 × effort × 0.833]",
          effects: [
            "Some readings finish much faster than average while others take longer.",
            "The same seed and action sequence always reproduce identical thresholds.",
          ],
        },
        {
          heading: "Weekly progress rate and team power",
          body:
            "Work accumulated each week equals team power raised to 0.8, multiplied by protocol speed and all active modifiers (experience, kinship, device rate, fatigue, lessons, blind factor, and council compute).",
          formula:
            "teamPower = Σ(founder: 0.84, hired: 0.55 + salary/3000) | weeklyWork = max(1, round(1000 × teamPower^0.8 × workRate × planRate))",
          effects: [
            "Adding a second researcher speeds up a project, with diminishing returns from the 0.8 exponent.",
            "Instrument class 2 adds a 1.20× speed multiplier.",
            "Blind experiments run at 0.80× speed but cut systematic bias in half.",
            "Each completed project lesson adds +0.03 speed (up to 5 lessons: +0.15).",
            "Modern careers scale total duration by the base effort factor (2.25).",
            "After 1920 the methods of the age raise planRate: +0.70 in 1945, +0.90 in 1960, +1.10 in 1990. Your own publishing record adds up to +0.25 and an instrument under 25 years old adds +0.20.",
          ],
        },
        {
          heading: "Four research protocols",
          body:
            "Choose a protocol to balance reading speed against measurement scatter.",
          formula:
            "Direct (0): speed 1.00×, scatter 1.00× | Comparative (1): speed 0.90×, scatter 1.00× | Screening (2): speed 1.18×, scatter 1.14× | Precision (3): speed 0.92×, scatter 0.84×",
          effects: [
            "Screening collects readings quickly but with higher scatter, often requiring more repeats.",
            "Precision is slightly slower per reading but produces tighter evidence with fewer repeats.",
            "Precision or blind experiments satisfy the precision career goal for matching staff traits.",
          ],
        },
        {
          heading: "Bayesian evidence pooling and error groups",
          body:
            "The engine does not naively average every reading. Measurements from the same error group (same device and calibration epoch) share a single systematic bias, so repeating readings on one device hits a confidence ceiling.",
          formula:
            "prior = 0.20 | group = [labId, deviceSerial, epoch] | bias = blind ? 0.175 : 0.35\n" +
            "logOdds = ln(0.20/0.80) + Σ_group [ (2 × weightedMean - 1) / (2 × (1/totalWeight + bias²)) ]\n" +
            "p = 1 / (1 + e^(-logOdds))",
          effects: [
            "Ten readings on one device are still capped by its shared bias² term; switching devices or recalibrating (which increments epoch) creates a NEW independent error group.",
            "Strong evidence requires p ≥ 0.95 AND at least 2 independent error groups.",
            "Preliminary evidence starts at p ≥ 0.80. Between 0.10 and 0.80 the result is inconclusive.",
            "If p < 0.10, data actively contradict the hypothesis.",
            "Active historical misconceptions in a field amplify systematic bias and increase false-positive risk.",
          ],
        },
        {
          heading: "Rare follow-up discovery",
          body:
            "Under management rules, a real observation has a small chance to yield one bonus follow-up reading.",
          formula: "chance = 0.02 + 0.01 × lessons (at most once per project)",
          effects: [
            "The bonus reading saves time but keeps the device's error group; it does not count as independent replication.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Peer Review, Journals and Royalties",
      summary:
        "Journal thresholds, review durations, revision risk, and publication payouts.",
      items: [
        {
          heading: "Three journal tiers",
          body:
            "Choosing journal tier (j = 0, 1, 2) sets required readings, review length, and royalty payout.",
          formula: "targetReadings = topicBase + j | Tier 2 (most selective): also requires strong evidence (p ≥ 0.95 and ≥ 2 groups)",
          effects: [
            "Submitting below the minimum count or sending only one error group to Tier 2 forces a revision.",
            "Submission pauses data collection while the team is free to start another project.",
          ],
        },
        {
          heading: "Review duration",
          body:
            "Base review times are 2, 3, and 5 weeks. In modern careers, review speeds up as more historical journals exist.",
          formula: "weeks = max(1, round(base[j] × reviewFactor(year)))",
          effects: [
            "Early 1900s reviews take longer due to fewer journals; later decades process submissions faster.",
          ],
        },
        {
          heading: "Revision risk formula",
          body:
            "Every submission carries a chance of revision. Selective journals raise risk; strong/clear evidence and extra readings reduce it.",
          formula:
            "risk = max(0.025, 0.18 + 0.04×j + (groups < 2 ? 0.09 : 0) - evidenceDiscount(max 0.12) - min(0.08, readings×0.008))",
          effects: [
            "Submitting with only 1 error group adds +0.09 directly to revision risk.",
            "At least 2 groups with strong evidence (or clear refutation p < 0.10) cuts risk by up to 0.12.",
            "Risk never falls below 0.025, so even strong papers occasionally draw reviewer follow-ups.",
          ],
        },
        {
          heading: "Royalties and paper score",
          body:
            "Published papers generate royalty income and contribute to recent scientific standing.",
          formula:
            "baseRoyalty = [10000, 19000, 30000] | modern weak result (0.10 ≤ p < 0.80): 0.35×\n" +
            "paperScore = 1 + j + (p ≥ 0.80 ? 1 : 0) + (groups ≥ 2 ? 1 : 0) + 2×verification + 2×priority",
          effects: [
            "Inconclusive papers earn far less income and little standing; gathering a few more readings usually pays off.",
            "Citations from other institutes continuously feed your standing score.",
            "Strong patent regimes increase royalties; open regimes reduce them slightly.",
            "Income tracks 0.60× of structural inflation to preserve purchasing power across decades.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Economy, Budget, Grants and Reserve Levy",
      summary:
        "Weekly burn, idle carrying costs, market cycles, grant acceptance, and insolvency.",
      items: [
        {
          heading: "Weekly burn and idle carrying costs",
          body:
            "Every week deducts operating overhead, campus upkeep, salaries, and active project costs.",
          formula:
            "weeklyBurn = operatingCost + campusUpkeep + Σ(hiredSalaries) + activeProjects × 420\n" +
            "idle extra device: +165/week | idle hired staff: +75/week (scaled by inflation and crises)",
          effects: [
            "Keeping unused extra devices or idle researchers silently drains cash every week.",
            "The budget preview looks 12 weeks ahead conservatively; falling below zero cash closes the institute.",
          ],
        },
        {
          heading: "Market cycle: inflation, crises and investment",
          body:
            "Device prices and operating costs shift across history with three overlapping terms.",
          formula:
            "inflation = min(20, floor((year - 1900) / 5)) | crisis = tightYear ? 8 : 0 | investment = rotating 10 discount\n" +
            "factor = (100 + inflation + crisis - investment) / 100",
          effects: [
            "During wars or economic crises (tight years), costs rise by 8 points and grant chances drop.",
            "Every 4 years, rotating sector investment lowers procurement costs by 10 points for selected disciplines.",
          ],
        },
        {
          heading: "Grant acceptance and cooldowns",
          body:
            "Grant approval depends on base tier, reputation/standing, active partnerships, and economic tightness.",
          formula:
            "base: 0.81 (first grant always 1.00) | competitive: 0.44 + rep/standing bonus + partnerships×0.035 (max 2) - tightYear×0.14\n" +
            "cap: 0.92 (up to 0.95 with difficulty scaling)",
          effects: [
            "Base grant amounts are 42500 and 64500, scaled by institute size and inflation.",
            "An approved application starts a 32–48 week cooldown; a refused fund reopens after 8 weeks.",
            "A refusal still costs some weeks, so boost standing and partnerships before applying.",
          ],
        },
        {
          heading: "Annual support and reserve levy",
          body:
            "At the turn of each year, annual support arrives—and excess cash reserves above a threshold are taxed.",
          formula:
            "threshold = round(300000 × incomeFactor) | levy = max(0, floor((cash - threshold) / 5))",
          effects: [
            "Hoarding cash triggers a one-fifth levy above the threshold; investing in better devices, campus upgrades, or training yields more value.",
            "Public opinion of science slightly raises or lowers annual support.",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Devices, Wear, Calibration and Resale",
      summary:
        "Precision (σ), adjacent interference, wear and breakdowns, calibration epochs, and resale math.",
      items: [
        {
          heading: "Precision (σ) and neighbor interference",
          body:
            "Higher device tiers lower measurement noise (σ from 0.86 down to 0.31). Placement inside the lab matters too.",
          formula: "σ tiers (6 levels): [0.86, 0.68, 0.54, 0.50, 0.40, 0.31]",
          effects: [
            "Lower σ reaches strong evidence with fewer readings and shorter project times.",
            "Placing a precision instrument (kind 0) orthogonally adjacent to a noisy model (model 1) degrades readings—leave space between them.",
          ],
        },
        {
          heading: "Wear, repair and calibration",
          body:
            "Under operations rules, an active device loses 1 condition point per week. Wear increases both breakdown risk and noise.",
          formula:
            "weeklyWear = -1 | breakMultiplier = 1 + (100 - condition) / 50  (3.00× at 0)\n" +
            "noiseMultiplier = 1 + (100 - condition) / 200  (1.50× at 0)",
          effects: [
            "Repair (base 7500) brings a broken device back online at condition 70.",
            "Service / calibration (base 3500) restores condition to 100 AND increments epoch, opening a NEW independent error group.",
            "While a device is broken, its project halts completely while salaries and overhead keep running.",
          ],
        },
        {
          heading: "Second-hand resale formula",
          body:
            "Any device not tied to an unfinished project or draft can be sold to cut idle costs.",
          formula:
            "resale = currentPrice × conditionFactor × demandFactor × (discontinued ? 0.80 : 1.00)\n" +
            "conditionFactor: broken = 0.15 | working = 0.20 + 0.60×(condition/100)\n" +
            "demandFactor = 0.60 + 0.60 × min(1, openTopics / 8)   [rounded to nearest 100]",
          effects: [
            "A well-maintained device needed by many open topics recovers most of its current price.",
            "Broken or discontinued devices sell cheaply; check open topics before liquidating.",
            "Past measurements keep their original error group via device serial numbers even after a sale.",
            "Second-hand purchase: each season (13 weeks) a dealer offers at most 2 used devices at condition 45–85, priced newPrice × (0.55 + 0.40 × condition/100). They are installed at once with no warranty, and the price always exceeds the resale value.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Staff, Specialization, Fatigue and Contracts",
      summary:
        "Learning rates, field bonuses, vigor penalties, contracts, and rival poaching offers.",
      items: [
        {
          heading: "Specialization points and field bonus",
          body:
            "Researchers earn points each week they work in a field. Reaching 2600 points grants full specialization.",
          formula:
            "learningRate = 100 + (skill - 8)×3 + traitAptitude + educationBonus\n" +
            "fieldBonus: 2600+ → +9 | 1300+ → +4 | nearby field: round(bonus × affinity)",
          effects: [
            "Analytical, meticulous, and communicative traits learn faster in matching disciplines.",
            "Historical researcher profiles often start already specialized in their report fields.",
          ],
        },
        {
          heading: "Fatigue, motivation and team cohesion",
          body:
            "Working builds fatigue; resting reduces it. Tired or unmotivated researchers slow down output.",
          formula:
            "tired (≥ 60): 0.85× output | low motivation (< 40): 0.90× output\n" +
            "cohesion = 1 + 0.03×(distinctTraits - 1) + 0.01×(highLoyaltyShare)",
          effects: [
            "A researcher who is both tired and unmotivated works at 0.765× speed.",
            "Mixing distinct personality traits inside one team improves cohesion.",
          ],
        },
        {
          heading: "Contracts and rival offers",
          body:
            "Contracts last 156 weeks (3 years). When motivation plus loyalty falls below 50, rivals may send offers every 4 weeks.",
          formula:
            "hireFee = 4 × salary | renewalBonus = 4 × salary (opens 8 weeks prior) | counterOffer = 8 × salary",
          effects: [
            "Rival offers remain open for 4 weeks; ignoring one causes the researcher to leave.",
            "If the last member of an active project leaves, that project automatically pauses.",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Disciplines, Affinity and Prerequisites",
      summary:
        "How closely related fields help each other, lab kinship, joint papers, and unlock bypasses.",
      items: [
        {
          heading: "Field affinity and lab kinship",
          body:
            "Disciplines connect via a weighted graph (strongest paths via max-product Floyd-Warshall). Recent projects determine your lab's kinship to each field.",
          formula:
            "recencyDecay = 0.85 per older project\n" +
            "speedMultiplier = 0.90 + 0.25 × kinship  (1.15× focused, 0.90× scattered)\n" +
            "noiseMultiplier = 1 - 0.10 × kinship  (0.90× focused, 1.00× scattered)",
          effects: [
            "Stepping through adjacent fields (e.g. physics → materials → nanotechnology) preserves speed and precision.",
            "Jumping to an unrelated field lowers speed temporarily until you refocus.",
            "Published papers in nearby fields carry over up to 5 experience points (affinity × 0.50).",
          ],
        },
        {
          heading: "Joint papers and prerequisite bypass",
          body:
            "When a team member holds a specialty with affinity ≥ 0.50 to the project field, the paper earns joint credit.",
          formula: "bypass: year ≥ unlockYear + 2  |  missingFoundationSpeed = 0.75×",
          effects: [
            "Two years after a topic unlocks, it opens even if its parent failed, preventing permanent deadlocks.",
            "Starting before the parent paper is known applies a 0.75× speed penalty.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Council, Vendors, Students and Disputes",
      summary:
        "Bridge grants, priority appeals, vendor trade-offs, standards, students, and extra compute.",
      items: [
        {
          heading: "Bridge grants and priority disputes",
          body:
            "A bridge grant (5200) unlocks a gated topic early. If a rival claims priority shortly before you, you can file an appeal (1200).",
          formula: "appealWin: firstObservation(you) < firstObservation(rival) AND announced ≤ rivalPublishDate",
          effects: [
            "Winning a priority appeal grants +2 reputation.",
            "Announcing your project early and logging the first observation protects your priority claim.",
          ],
        },
        {
          heading: "Three equipment vendors",
          body:
            "Council device orders balance cost, lead time, and warranty.",
          formula:
            "Meridian (Domestic): 2 weeks, 1.00× price, 26-week warranty\n" +
            "Atlas (Import): 4 weeks (+8 in tight years), 0.86× price, 13-week warranty\n" +
            "North (Regional): 1 week, 1.16× price, 52-week warranty and 2 service credits",
          effects: [
            "Imports are cheaper in calm years but suffer +8-week delays during tight historical periods.",
          ],
        },
        {
          heading: "Students, standards and compute",
          body:
            "Training students (4500, 26 weeks), buying reference standards (1800 / 3400), interlab comparisons (2400), data/software deposits (1300 / 1100), and extra compute capacity (12000) build long-term capability.",
          effects: [
            "Retaining a graduating student gives the lead +1 skill and +1 reputation.",
            "Placing a student at a partner grants you +2 reputation and the partner +1.",
            "Extra compute lets you boost 2 active projects simultaneously.",
            "Guest researchers (4000, 13 weeks) provide temporary capacity during tight periods.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Society, History and Rivals",
      summary:
        "Literature lag, ethics compliance, public opinion, patent regimes, and rival behaviors.",
      items: [
        {
          heading: "Historical modifiers",
          body:
            "Modern careers tie communication speed, ethics compliance, patents, and famous historical misconceptions directly into simulation math.",
          effects: [
            "Literature lag: rival papers take longer to arrive in early decades and speed up with modern communications.",
            "Ethics load: human and animal research fields incur rising setup costs over time.",
            "Public opinion: shifts annual public support modestly up or down.",
            "Misconceptions: active historical errors temporarily amplify systematic bias in affected fields.",
          ],
        },
        {
          heading: "Rival strategies and delegated growth",
          body:
            "Three rivals react differently to your published work. Delegated labs only expand when cash runway exceeds 156 weeks (3 years).",
          effects: [
            "Rival 1 tends to follow the fields you focus on.",
            "Rival 2 prefers replicating your strong findings.",
            "Rival 3 deliberately pivots away from your active fields.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Quick Reference: What Happens If...?",
      summary:
        "Fast answers to the most common situations and recommended responses.",
      items: [
        {
          heading: "Common situations",
          body:
            "Use this checklist whenever you are unsure how a choice will play out.",
          effects: [
            "Minimum readings reached, evidence inconclusive → Submitting publishes an inconclusive result with no reputation and 0.35× royalty in modern mode. Gather more readings or recalibrate.",
            "All readings from one device → Shared bias caps evidence, revision risk rises by +0.09, and Tier 2 rejects it. Use a second device or recalibrate.",
            "Device broke down → That project pauses while salaries continue. Repair (condition 70) or service (condition 100 + new error group).",
            "Cash running low → Halt new buys, sell idle extra devices, apply for a grant. Cash below zero ends the career.",
            "Too much cash banked → Anything above 300000×incomeFactor is levied by one-fifth at year end. Invest instead.",
            "Staff tired or unmotivated → Output drops to 0.85× / 0.90×; motivation+loyalty below 50 invites rival offers.",
            "Switching to distant fields → Kinship drops and speed falls toward 0.90×. Grow through adjacent fields for up to 1.15×.",
            "Keyboard shortcuts → Space toggles the clock, Enter confirms the focused action, Esc closes dialogs.",
          ],
        },
      ],
    },
  ],
};
