import { choice, type StoryScene } from "./storiesRules";

/** 1914–1947. */
export const era2: StoryScene[] = [
  { id: "parcel", medium: "letter", from: 1914, to: 1916, lapse: 1, choices: [
    choice({ cash: -0.5 }, [5, 7], { now: { rep: 3, cash: 1 } }),
    choice({}, [5, 7], { now: { team: 5, rep: 1 } }),
    choice({ rep: 1 }, [5, 7], { now: { rep: -2 } }),
  ] },
  { id: "xray", medium: "letter", from: 1914, to: 1917, cast: {}, lapse: 1, choices: [
    choice({ cash: -0.5, rep: 1, tired: 15 }, [1, 4], { now: { skill: 1, team: 5 } }),
    choice({ mood: -12 }, [1, 4], { now: { cash: 1 } }),
  ] },
  { id: "gas", medium: "memo", from: 1915, to: 1918, need: { papers: 3 }, lapse: 2, choices: [
    choice({ cash: 4 }, [3, 8], { now: { rep: -4, team: -10 } }),
    choice({ cash: 1.5 }, [2, 6], { now: { team: 8, rep: 1 } }),
    choice({ team: -3 }, [3, 8], { now: { rep: 2 } }),
  ] },
  { id: "flu", medium: "telegram", from: 1918, to: 1919, lapse: 2, choices: [
    choice({ cash: -1, toil: 15, rep: 2 }, [1, 2], { now: { cash: 1.5, team: 6 } }),
    choice({ cash: -0.6 }, [1, 2], { now: { rep: 1 } }),
    choice({ team: 3 }, [1, 2], { now: { rep: -1 } }),
  ] },
  { id: "union", medium: "letter", from: 1919, to: 1925, lapse: 2, choices: [
    choice({ cash: 1.5 }, [4, 8], { now: { rep: -2 } }),
    choice({ cash: -0.8 }, [4, 8], { now: { rep: 3, cash: 1.5 } }),
    choice({}, [4, 8], { now: { rep: -1 } }),
  ] },
  { id: "potatoes", medium: "memo", from: 1920, to: 1924, need: { staff: 2 }, lapse: 2, choices: [
    choice({ cash: -1.2, team: 7 }),
    choice({ cash: -0.5, team: 4 }, [1, 2], { now: { team: 5 } }),
    choice({ team: -7 }),
  ] },
  { id: "clerk", medium: "letter", from: 1919, to: 1935, lapse: 1, choices: [
    choice({ cash: -0.4, toil: 3 }, [1, 3], { odds: 0.4, now: { rep: 4 } }, { now: { team: 4 } }),
    choice({}, [2, 5], { odds: 0.4, now: { rep: -1 } }, { now: { team: 1 } }),
  ] },
  { id: "radio", medium: "letter", from: 1923, to: 1933, cast: {}, lapse: 2, choices: [
    choice({ cash: 1, fame: 3, tired: 8 }, [1, 4], { odds: 0.5, now: { rep: 3 } }, { now: { team: 4 } }),
    choice({ cash: 0.6, rep: 1 }, [1, 3], { now: { team: 3 } }),
    choice({}),
  ] },
  { id: "additive", medium: "memo", from: 1924, to: 1931, need: { papers: 5 }, lapse: 2, choices: [
    choice({ cash: -0.5 }, [9, 15], { now: { rep: 4, cash: 1 } }),
    choice({ cash: 4 }, [8, 14], { now: { rep: -5 } }),
    choice({}, [8, 14], { now: { rep: -2 } }),
  ] },
  { id: "tables", medium: "letter", from: 1926, to: 1936, lapse: 2, choices: [
    choice({ cash: 1.5 }, [1, 3], { odds: 0.5, now: { rep: 4 } }, { now: { rep: -3 } }),
    choice({ cash: -1, rep: 1 }, [3, 8], { now: { rep: 2 } }),
    choice({}, [2, 5], { now: { team: -4 } }),
  ] },
  { id: "film", medium: "letter", from: 1927, to: 1938, need: { devices: 1 }, lapse: 2, choices: [
    choice({ cash: 2.5, toil: 8 }, [1, 2], { now: { cash: 0.6, team: 4 } }),
    choice({ cash: 1 }, [1, 2], { now: { rep: 1, team: 4 } }),
    choice({}),
  ] },
  { id: "textbook", medium: "letter", from: 1930, to: 1942, need: { papers: 3 }, lapse: 1, choices: [
    choice({ cash: 1, toil: 8 }, [9, 14], { now: { cash: 1, rep: 2 } }),
    choice({}, [5, 10], { now: { rep: -1 } }),
  ] },
  { id: "crash", medium: "telegram", from: 1929, to: 1932, need: { staff: 2 }, lapse: 2, choices: [
    choice({ cash: 2, team: -9 }, [3, 5], { to: "crash2" }),
    choice({ cash: -2, team: 5 }, [3, 6], { now: { cash: 1.5 } }),
    choice({}, [2, 3], { now: { cash: -1.5 } }),
  ] },
  { id: "crash2", medium: "memo", lapse: 1, choices: [
    choice({ cash: -2.5, team: 15 }, [2, 4], { now: { rep: 1, team: 4 } }),
    choice({ team: -10 }, [2, 4], { now: { team: -3, rep: -1 } }),
  ] },
  { id: "refugee", medium: "letter", from: 1933, to: 1938, lapse: 2, choices: [
    choice({ cash: -2 }, [1, 2], { to: "refugee2" }),
    choice({ cash: -0.7 }, [2, 4], { now: { rep: 1, team: 4 } }),
    choice({}, [2, 4], { now: { team: -6 } }),
  ] },
  { id: "refugee2", medium: "memo", lapse: 1, choices: [
    choice({ cash: -1.5 }, [8, 14], { now: { rep: 3, cash: 2, team: 6 } }),
    choice({}, [8, 14], { now: { team: -4 } }),
  ] },
  { id: "holdback", medium: "letter", from: 1939, to: 1944, need: { papers: 3 }, lapse: 1, choices: [
    choice({ team: -5 }, [2, 6], { odds: 0.6, now: { rep: 3 } }, { now: { team: -4 } }),
    choice({ rep: 1 }, [2, 6], { now: { rep: -1, team: -8 } }),
  ] },
  { id: "shelter", medium: "memo", from: 1939, to: 1944, need: { papers: 3 }, lapse: 1, choices: [
    choice({ cash: -1.2 }, [2, 5], { now: { cash: 0.8, team: 6 } }),
    choice({}, [1, 3], { odds: 0.45, now: { cash: -2, team: -5 } }, { now: { team: 2 } }),
  ] },
  { id: "postwar", medium: "memo", from: 1945, to: 1947, lapse: 1, choices: [
    choice({ cash: -1.5, team: 5 }, [4, 9], { now: { cash: 3, rep: 1 } }),
    choice({ cash: 0.5 }, [4, 9], { now: { cash: -1.2 } }),
  ] },
];
