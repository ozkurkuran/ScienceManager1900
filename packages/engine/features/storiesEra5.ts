import { choice, type StoryScene } from "./storiesRules";

/**
 * 2027–2100, for careers that go on after the documented history. Nothing here may start
 * before 2027: a career that ends in 2026 must keep its draws.
 */
export const era5: StoryScene[] = [
  { id: "coauthor", medium: "email", from: 2027, to: 2031, cast: {}, lapse: 0, choices: [
    choice({ toil: 4 }, [2, 4], { now: { rep: 3 } }),
    choice({ mood: 6 }, [2, 4], { odds: 0.5, now: { rep: -3 } }, { now: { rep: 2 } }),
  ] },
  { id: "flood", medium: "memo", from: 2028, to: 2036, lapse: 2, choices: [
    choice({ cash: -1.2, toil: 8 }, [1, 2], { to: "flood2" }),
    choice({ cash: -0.4 }, [3, 6], { now: { rep: -1 } }),
    choice({}, [1, 3], { now: { rep: -1, team: -5 } }),
  ] },
  { id: "flood2", medium: "memo", lapse: 1, choices: [
    choice({ rep: 1 }, [2, 5], { now: { rep: 2, cash: 1.5 } }),
    choice({}, [2, 5], { now: { rep: -2 } }),
  ] },
  { id: "robot", medium: "memo", from: 2030, to: 2038, need: { devices: 1 }, lapse: 1, choices: [
    choice({ cash: -0.4, team: 6 }, [2, 5], { now: { cash: 1.5, team: 3 } }),
    choice({ team: -2 }, [4, 7], { now: { rep: 2, team: 4 } }),
    choice({ cash: 1, team: -8 }, [1, 3], { now: { cash: -1.2, team: 4 } }),
  ] },
  { id: "commons", medium: "letter", from: 2032, to: 2040, need: { papers: 5 }, lapse: 2, choices: [
    choice({ cash: -1, toil: 6, rep: 1 }, [2, 4], { to: "commons2" }),
    choice({ rep: 1 }, [2, 4], { now: { rep: -3 } }),
    choice({}, [2, 5], { now: { rep: -1 } }),
  ] },
  { id: "commons2", medium: "letter", lapse: 1, choices: [
    choice({ cash: -1 }, [1, 3], { odds: 0.6, now: { rep: 4 } }, { now: { rep: 1, team: 4 } }),
    choice({}, [2, 4], { now: { rep: 1 } }),
  ] },
  { id: "byhand", medium: "memo", from: 2034, to: 2075, cast: {}, lapse: 1, choices: [
    choice({ mood: 8, tired: 8 }, [1, 2], { odds: 0.5, now: { rep: 3, skill: 1, fame: 2 } }, { now: { skill: 1, team: 4 } }),
    choice({ mood: 2 }, [2, 4], { now: { team: 4 } }),
    choice({ mood: -6 }),
  ] },
  { id: "heat", medium: "memo", from: 2036, to: 2090, lapse: 2, choices: [
    choice({ toil: 10, team: 3 }, [1, 2], { now: { rep: 2, team: 3 } }),
    choice({ cash: -1 }, [1, 3], { now: { cash: 1.2, team: 4 } }),
    choice({ team: 7 }, [1, 1], { now: { cash: -0.8 } }),
  ] },
  { id: "forged", medium: "memo", from: 2038, to: 2046, need: { devices: 1, papers: 1 }, lapse: 2, choices: [
    choice({ cash: -1.2, rep: -1 }, [1, 3], { now: { rep: 4 } }),
    choice({ toil: 3 }, [2, 5], { now: { rep: 2 } }),
    choice({}, [1, 4], { odds: 0.6, now: { rep: -4 } }, { now: { team: -3 } }),
  ] },
  { id: "town", medium: "letter", from: 2041, to: 2049, need: { papers: 3 }, lapse: 2, choices: [
    choice({ cash: -0.8, rep: 1 }, [2, 4], { to: "town2" }),
    choice({ toil: 3 }, [2, 5], { now: { rep: 2 } }),
    choice({}, [2, 4], { now: { rep: -3 } }),
  ] },
  { id: "town2", medium: "letter", lapse: 1, choices: [
    choice({ cash: -0.4 }, [1, 3], { now: { rep: 3, team: 4 } }),
    choice({}, [1, 3], { now: { rep: -2 } }),
  ] },
  { id: "anniversary", medium: "email", from: 2048, to: 2049, lapse: 2, choices: [
    choice({}, 2050, { now: { rep: 3, team: 3 } }),
    choice({ rep: 1 }, 2050, { now: { rep: -2, team: 4 } }),
    choice({ team: 2 }, 2050, { now: { team: 7 } }),
  ] },
  { id: "blackbox", medium: "email", from: 2051, to: 2060, cast: {}, need: { papers: 3 }, lapse: 2, choices: [
    choice({ rep: 1 }, [2, 5], { now: { rep: 2, cash: 1 } }),
    choice({ cash: -1.2, mood: 5 }, [1, 1], { if: { who: "here" }, to: "blackbox2" }, { now: { rep: 1 } }),
    choice({ mood: -4 }, [2, 5], { now: { rep: -1 } }),
  ] },
  { id: "blackbox2", medium: "email", cast: {}, lapse: 1, choices: [
    choice({ mood: 6 }, [2, 5], { now: { rep: 4, fame: 3 } }),
    choice({ mood: -4 }, [2, 5], { now: { rep: 1, fame: 1 } }),
  ] },
  { id: "farside", medium: "telegram", from: 2055, to: 2064, lapse: 0, choices: [
    choice({}, [1, 2], { now: { rep: 3 } }),
    choice({ team: 4 }, [1, 2], { now: { rep: 1, team: 7 } }),
    choice({ cash: -1 }, [1, 2], { now: { rep: 2, cash: 1.5 } }),
  ] },
  { id: "nightlock", medium: "memo", from: 2058, to: 2067, lapse: 1, choices: [
    choice({ cash: -0.3, toil: 10 }, [1, 3], { now: { rep: 2, team: -5 } }),
    choice({ team: 4 }, [1, 3], { now: { cash: 1, team: 3 } }),
    choice({}, [1, 3], { now: { rep: 2, team: 2 } }),
  ] },
  { id: "paper", medium: "letter", from: 2062, to: 2070, lapse: 2, choices: [
    choice({ cash: -1 }, [3, 7], { now: { cash: 1.6, team: 4 } }),
    choice({ cash: -0.2 }, [3, 7], { now: { team: 4 } }),
    choice({}, [3, 7], { now: { team: -2 } }),
  ] },
  { id: "voice", medium: "letter", from: 2066, to: 2074, need: { devices: 1 }, lapse: 2, choices: [
    choice({ team: 4 }, [2, 5], { now: { team: 6 } }),
    choice({ cash: -0.6 }, [3, 6], { now: { rep: 3 } }),
    choice({}, [2, 5], { now: { team: -5 } }),
  ] },
  { id: "openday", medium: "memo", from: 2071, to: 2099, lapse: 2, choices: [
    choice({ toil: 5 }, [1, 3], { now: { rep: 3 } }),
    choice({ cash: -0.3 }, [6, 9], { now: { rep: 1, team: 5 } }),
    choice({}, [1, 1], { now: { rep: -1, team: 2 } }),
  ] },
  { id: "stork", medium: "memo", from: 2074, to: 2082, need: { devices: 1 }, lapse: 0, choices: [
    choice({ team: 4 }, [2, 4], { now: { cash: -0.8, team: 5 } }),
    choice({ cash: -1 }, [2, 4], { now: { cash: 2, rep: 1 } }),
    choice({ team: -5 }, [1, 2], { now: { rep: -3 } }),
  ] },
  { id: "penpals", medium: "email", from: 2078, to: 2086, lapse: 1, choices: [
    choice({ cash: -0.6 }, [2, 4], { now: { rep: 3, cash: 1 } }),
    choice({}, [1, 3], { now: { rep: -1 } }),
    choice({ rep: -1 }, [2, 4], { now: { rep: 3, team: 3 } }),
  ] },
  { id: "bench", medium: "letter", from: 2082, to: 2090, need: { papers: 3 }, lapse: 1, choices: [
    choice({ rep: 2, team: -4 }, [2, 5], { now: { cash: 1.6, rep: 1 } }),
    choice({ toil: 4 }, [2, 5], { now: { rep: 1, team: 5 } }),
    choice({ cash: -0.6 }, [2, 5], { now: { rep: 1, team: 3 } }),
  ] },
  { id: "longrun", medium: "memo", from: 2086, to: 2089, lapse: 1, choices: [
    choice({ cash: -0.8 }, 2090, { now: { rep: 4 } }),
    choice({ toil: 3 }, 2090, { now: { rep: 1, team: 4 } }),
    choice({ team: 2 }, 2090, { now: { rep: -1, team: 3 } }),
  ] },
  { id: "box", medium: "memo", from: 2094, to: 2098, lapse: 2, choices: [
    choice({}, 2100, { now: { rep: 2, team: 3 } }),
    choice({ cash: -0.4 }, 2100, { now: { rep: 3, team: 2 } }),
    choice({ team: 4 }, 2100, { now: { team: 8 } }),
  ] },
  // Second round: between the first ones, and nearly all without published papers.
  { id: "cook", medium: "memo", from: 2029, to: 2037, lapse: 1, choices: [
    choice({ cash: -1, team: 6 }, [2, 4], { now: { rep: 2, team: 3 } }),
    choice({ team: -4 }, [1, 3], { now: { rep: 2, cash: 1 } }),
    choice({ toil: 5 }, [1, 3], { now: { team: 6 } }),
  ] },
  { id: "lottery", medium: "memo", from: 2033, to: 2041, cast: {}, lapse: 2, choices: [
    choice({ cash: -0.6, mood: 6 }, [1, 3], { now: { team: 6 } }),
    choice({ mood: 3, team: -2 }, [1, 1], { now: { loyal: 3, team: 3 } }),
    choice({}, [1, 3], { now: { mood: -6, team: -2 } }),
  ] },
  { id: "bridge", medium: "letter", from: 2035, to: 2043, lapse: 2, choices: [
    choice({ rep: -1, team: 2 }, [1, 2], { now: { rep: 4 } }),
    choice({ toil: 6 }, [1, 3], { now: { cash: 1.2, rep: 1 } }),
    choice({}, [1, 3], { now: { rep: -3 } }),
  ] },
  { id: "snow", medium: "memo", from: 2037, to: 2045, lapse: 1, choices: [
    choice({ cash: -0.4, team: 5 }, [1, 4], { now: { cash: 1.6, team: 3 } }),
    choice({ toil: 2 }, [1, 2], { now: { rep: 1 } }),
    choice({ cash: -0.9 }, [1, 3], { now: { rep: 2, cash: 1 } }),
  ] },
  { id: "payslip", medium: "email", from: 2039, to: 2047, lapse: 2, choices: [
    choice({ cash: -1.8, team: 8 }, [2, 4], { now: { rep: 2, cash: 1 } }),
    choice({ toil: 6 }, [1, 2], { now: { team: 6 } }),
    choice({ team: -6 }, [1, 2], { now: { cash: -1.2, team: -2 } }),
  ] },
  { id: "garden", medium: "letter", from: 2042, to: 2050, lapse: 2, choices: [
    choice({ rep: 1, team: -3 }, [1, 3], { now: { rep: 1, team: 6 } }),
    choice({ cash: -0.3 }, [1, 2], { now: { team: 4 } }),
    choice({}, [2, 4], { now: { rep: -2 } }),
  ] },
  { id: "wedding", medium: "letter", from: 2044, to: 2052, cast: {}, lapse: 1, choices: [
    choice({ cash: -0.4, mood: 9 }, [1, 3], { now: { rep: 3 } }),
    choice({ mood: -4 }, [1, 3], { now: { mood: -4 } }),
    choice({ mood: -12 }, [2, 4], { now: { rep: -1, team: 3 } }),
  ] },
  { id: "band", medium: "letter", from: 2046, to: 2054, lapse: 0, choices: [
    choice({ toil: 4 }, [2, 5], { now: { rep: 1, team: 6 } }),
    choice({ cash: -1 }, [2, 5], { now: { cash: 1.8 } }),
    choice({}, [1, 3], { now: { rep: -2 } }),
  ] },
  { id: "soloprize", medium: "email", from: 2047, to: 2055, need: { papers: 3, staff: 2 }, lapse: 2, choices: [
    choice({ cash: 1.5, rep: 2, team: -3 }, [1, 2], { now: { team: 5 } }),
    choice({ team: 8 }, [2, 3], { odds: 0.5, now: { rep: 4 } }, { now: { team: 4 } }),
    choice({ rep: 3, team: -8 }, [1, 2], { now: { rep: -4 } }),
  ] },
  { id: "island", medium: "letter", from: 2050, to: 2058, lapse: 2, choices: [
    choice({ cash: -1, rep: 1 }, [1, 1], { to: "island2" }),
    choice({ team: 3 }, [2, 4], { now: { rep: 1, team: -2 } }),
    choice({}, [2, 4], { now: { rep: -1 } }),
  ] },
  { id: "island2", medium: "letter", lapse: 1, choices: [
    choice({ cash: -0.8, team: 3 }, [3, 6], { now: { rep: 4 } }),
    choice({ team: -3 }, [2, 3], { now: { team: -3 } }),
  ] },
  { id: "soup", medium: "letter", from: 2053, to: 2061, lapse: 2, choices: [
    choice({ cash: 3 }, [1, 3], { now: { rep: -4 } }),
    choice({ cash: 1, toil: 5 }, [1, 2], { now: { rep: 3, cash: 0.8 } }),
    choice({}),
  ] },
  { id: "annex", medium: "letter", from: 2057, to: 2065, lapse: 2, choices: [
    choice({ cash: -1.5 }, [2, 4], { now: { cash: 2.4, rep: 1 } }),
    choice({ toil: 3 }, [1, 2], { now: { team: 5 } }),
    choice({}, [2, 4], { now: { cash: -1.5 } }),
  ] },
  { id: "lunchbox", medium: "memo", from: 2060, to: 2068, lapse: 2, choices: [
    choice({ cash: -1.2, team: 5 }, [1, 3], { now: { cash: 2, team: 4 } }),
    choice({ toil: 4 }, [1, 1], { now: { rep: 2, team: 5 } }),
    choice({}, [2, 4], { now: { team: 3 } }),
  ] },
  { id: "applicants", medium: "memo", from: 2064, to: 2072, lapse: 0, choices: [
    choice({ rep: 1 }, [2, 4], { now: { rep: 3, team: -5 } }),
    choice({ team: 3 }, [2, 4], { now: { rep: 2, team: 5 } }),
    choice({ toil: 4 }, [2, 4], { now: { rep: 3 } }),
  ] },
  { id: "guests", medium: "memo", from: 2068, to: 2076, lapse: 2, choices: [
    choice({ toil: 8, rep: 2 }, [1, 2], { to: "guests2" }),
    choice({ cash: -0.3 }, [1, 3], { now: { rep: 2, team: 2 } }),
    choice({}, [1, 3], { now: { rep: -2 } }),
  ] },
  { id: "guests2", medium: "memo", lapse: 2, choices: [
    choice({ team: 2 }, [1, 3], { now: { rep: 3, team: 3 } }),
    choice({ cash: -0.5 }, [1, 3], { now: { cash: 1.5, rep: -3 } }),
    choice({}, [1, 2], { now: { rep: 1 } }),
  ] },
  { id: "football", medium: "email", from: 2072, to: 2080, cast: {}, lapse: 2, choices: [
    choice({ toil: 5, team: 5 }, [1, 1], { odds: 0.4, now: { cash: 1.5, mood: 6 } }, { now: { team: 5 } }),
    choice({ cash: -0.2 }, [1, 1], { now: { rep: 1, team: 4 } }),
    choice({}, [1, 1], { now: { cash: -0.6 } }),
  ] },
  { id: "storm", medium: "memo", from: 2076, to: 2084, lapse: 2, choices: [
    choice({ toil: 3 }, [1, 3], { now: { rep: 3, cash: 0.8 } }),
    choice({}, [1, 1], { odds: 0.6, now: { rep: 4, team: 3 } }, { now: { rep: -3 } }),
    choice({}, [2, 4], { now: { rep: -1 } }),
  ] },
  { id: "street", medium: "letter", from: 2080, to: 2088, lapse: 2, choices: [
    choice({ rep: 1 }, [1, 3], { now: { team: 5 } }),
    choice({ team: 4 }, [2, 5], { now: { rep: 3, team: 3 } }),
    choice({}),
  ] },
  { id: "cathouse", medium: "letter", from: 2083, to: 2091, lapse: 2, choices: [
    choice({ cash: 1.5 }, [2, 5], { now: { cash: 1.5, team: 2 } }),
    choice({ cash: -0.8 }, [3, 6], { now: { rep: 3, team: 3 } }),
    choice({ rep: 1 }, [1, 3], { now: { team: 4 } }),
  ] },
  { id: "gulls", medium: "letter", from: 2085, to: 2093, need: { papers: 3 }, lapse: 2, choices: [
    choice({ cash: -0.8, toil: 5 }, [1, 2], { now: { rep: 3, cash: 1.2 } }),
    choice({ toil: 6 }, [2, 4], { now: { rep: 3 } }),
    choice({}, [1, 2], { now: { rep: -3 } }),
  ] },
  { id: "trainees", medium: "memo", from: 2088, to: 2096, lapse: 2, choices: [
    choice({ cash: -1.2, team: 5 }, [2, 4], { now: { cash: 2, rep: 2 } }),
    choice({ team: 2 }, [1, 1], { now: { cash: -1, team: 5 } }),
    choice({ team: -4 }, [1, 2], { now: { rep: -3 } }),
  ] },
  { id: "lift", medium: "memo", from: 2090, to: 2098, cast: {}, lapse: 2, choices: [
    choice({ cash: -0.3 }, [1, 1], { now: { cash: 1.5 } }),
    choice({ toil: 4, mood: 4 }, [1, 2], { now: { rep: 4 } }),
    choice({}, [1, 1], { now: { cash: -1.2, mood: 4 } }),
  ] },
  { id: "sourdough", medium: "memo", from: 2092, to: 2099, lapse: 0, choices: [
    choice({ team: 5 }, [1, 2], { now: { team: 7 } }),
    choice({ toil: 3 }, [1, 3], { now: { rep: 4 } }),
    choice({ cash: 1.5, team: -3 }, [1, 2], { now: { rep: -2, team: -3 } }),
  ] },
  { id: "tendark", medium: "letter", from: 2096, to: 2098, lapse: 1, choices: [
    choice({ toil: 8 }, 2100, { now: { rep: 3, team: 6 } }),
    choice({ toil: 2 }, 2100, { now: { rep: 1, team: 4 } }),
    choice({ rep: -1 }, 2100, { now: { rep: -3 } }),
  ] },
];
