import { choice, type StoryScene } from "./storiesRules";

/** 1946–1989. */
export const era3: StoryScene[] = [
  { id: "surplus", medium: "clipping", from: 1946, to: 1950, lapse: 1, choices: [
    choice({ cash: -1.2 }, [1, 1], { odds: 0.5, now: { cash: 3 } }, { now: { team: 6 } }),
    choice({}),
  ] },
  { id: "oath", medium: "memo", from: 1949, to: 1956, cast: {}, lapse: 1, choices: [
    choice({ cash: -1.8, loyal: 6, mood: 12 }, [5, 9], { now: { rep: 3, cash: 1 } }),
    choice({ mood: -15 }, [5, 9], { now: { rep: -2 } }),
    choice({ cash: -0.7, mood: -4 }, [3, 6], { now: { rep: 1 } }),
  ] },
  { id: "capsule", medium: "memo", from: 1950, to: 1950, lapse: 2, choices: [
    choice({ team: 3 }, 2000, { now: { rep: 2, team: 5 } }),
    choice({ rep: 1 }, 2000, { now: { team: 8 } }),
    choice({ team: 5 }, 2000, { now: { team: 8 } }),
  ] },
  { id: "machine", medium: "letter", from: 1951, to: 1966, need: { papers: 5 }, lapse: 1, choices: [
    choice({ cash: -2.5 }, [5, 9], { now: { rep: 3, cash: 3 } }),
    choice({ team: 4 }, [5, 9], { odds: 0.5, now: { rep: 3 } }, { now: { rep: -1 } }),
  ] },
  { id: "teeth", medium: "letter", from: 1955, to: 1962, lapse: 2, choices: [
    choice({ cash: -1, toil: 10 }, [2, 5], { now: { rep: 4, team: 8 } }),
    choice({}, [3, 3], { now: { rep: -1 } }),
    choice({}),
  ] },
  { id: "television", medium: "letter", from: 1955, to: 1968, cast: {}, need: { devices: 1 }, lapse: 2, choices: [
    choice({ fame: 2, tired: 5 }, [1, 3], { now: { cash: 1, rep: 2 } }),
    choice({ cash: 0.5, rep: 1 }, [1, 3], { odds: 0.5, now: { rep: -2 } }, { now: { mood: -5 } }),
    choice({ mood: -4 }),
  ] },
  { id: "computers", medium: "memo", from: 1956, to: 1967, lapse: 2, choices: [
    choice({ cash: -1.8, team: 6 }, [4, 8], { now: { cash: 2.5, rep: 2 } }),
    choice({ cash: 1, team: -10 }, [1, 3], { now: { cash: -1.8 } }),
    choice({}, [3, 6], { now: { rep: -2 } }),
  ] },
  { id: "satellite", medium: "memo", from: 1957, to: 1960, lapse: 1, choices: [
    choice({ cash: 3 }, [3, 6], { odds: 0.5, now: { cash: -2 } }, { now: { cash: 1, rep: 1 } }),
    choice({ cash: 0.8 }, [2, 4], { now: { cash: 1.5, rep: 1 } }),
  ] },
  { id: "consent", medium: "memo", from: 1962, to: 1972, need: { field: ["MED", "BIO"] }, lapse: 1, choices: [
    choice({ cash: -1.8 }, [2, 6], { now: { rep: 3, cash: 1.5 } }),
    choice({}, [2, 6], { odds: 0.5, now: { rep: -4 } }, { now: { team: -4 } }),
  ] },
  { id: "sitin", medium: "memo", from: 1968, to: 1970, lapse: 2, choices: [
    choice({ toil: 10, team: 4 }, [12, 15], { now: { cash: 2.5 } }),
    choice({ rep: -1, team: -8 }, [12, 15], { now: { cash: -1.2 } }),
    choice({}, [1, 2], { now: { team: 4 } }),
  ] },
  { id: "moon", medium: "memo", from: 1969, to: 1973, need: { papers: 5 }, lapse: 1, choices: [
    choice({ rep: -1 }, [1, 2], { now: { rep: 2, cash: 1 } }),
    choice({ toil: 12 }, [1, 1], { odds: 0.7, now: { team: 9 } }, { now: { rep: -3 } }),
  ] },
  { id: "greenhouse", medium: "memo", from: 1973, to: 1977, need: { devices: 1 }, lapse: 1, choices: [
    choice({ cash: -1.5 }, [2, 4], { now: { cash: 2.4, team: 3 } }),
    choice({ cash: 0.5, team: -4 }),
  ] },
  { id: "pause", medium: "letter", from: 1974, to: 1978, need: { field: ["BIO", "MED"] }, lapse: 0, choices: [
    choice({ team: -5 }, [1, 3], { now: { cash: 2, rep: 1 } }),
    choice({}, [1, 3], { odds: 0.6, now: { rep: -3, cash: -1 } }, { now: { rep: 1, team: -3 } }),
  ] },
  { id: "fraud", medium: "memo", from: 1974, to: 1989, cast: {}, lapse: 2, choices: [
    choice({ cash: -1.2, mood: 8 }, [1, 2], { if: { who: "here" }, to: "fraud2" }, { now: { rep: 2 } }),
    choice({}, [2, 5], { odds: 0.5, now: { rep: 1 } }, { now: { mood: -8, rep: -1 } }),
    choice({ mood: -10 }, [2, 5], { now: { rep: -4 } }),
  ] },
  { id: "fraud2", medium: "letter", cast: {}, lapse: 1, choices: [
    choice({ cash: -1, loyal: 6, mood: 10 }, [2, 4], { now: { rep: 4, fame: 4 } }),
    choice({ mood: -14 }, [2, 4], { now: { rep: -2 } }),
  ] },
  { id: "river", medium: "memo", from: 1977, to: 1987, lapse: 1, choices: [
    choice({ cash: -1, rep: 1 }, [2, 5], { odds: 0.6, now: { cash: 2, rep: 2 } }, { now: { team: -5 } }),
    choice({}, [1, 2], { odds: 0.6, now: { cash: 1, rep: 2 } }, { now: { rep: -2 } }),
  ] },
  { id: "software", medium: "memo", from: 1981, to: 1990, cast: {}, lapse: 1, choices: [
    choice({ mood: 5 }, [5, 9], { now: { cash: 1, rep: 3 } }),
    choice({ cash: 1.5, mood: -2 }, [3, 6], { odds: 0.5, now: { cash: 2 } }, { now: { cash: -1 } }),
  ] },
  { id: "network", medium: "memo", from: 1978, to: 1988, cast: {}, lapse: 1, choices: [
    choice({ cash: -0.8, mood: 6 }, [3, 6], { now: { rep: 2, cash: 1.5 } }),
    choice({}, [2, 4], { now: { rep: -1 } }),
  ] },
];
