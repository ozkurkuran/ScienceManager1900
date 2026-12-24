import { choice, type StoryScene } from "./storiesRules";

/** 1900–1914. The texts are in apps/web/src/features/stories. */
export const era1: StoryScene[] = [
  { id: "exhibit", medium: "letter", from: 1900, to: 1904, lapse: 2, choices: [
    choice({ cash: 1.5, toil: 10 }, [8, 12], { to: "exhibit2" }),
    choice({ cash: 0.6, rep: 1 }, [2, 4], { now: { cash: 1 } }),
    choice({}),
  ] },
  { id: "exhibit2", medium: "letter", lapse: 1, choices: [
    choice({ cash: -1, team: 4 }, [3, 6], { odds: 0.7, now: { cash: 1.5, rep: 2 } }, { now: { team: 5 } }),
    choice({}, [4, 6], { now: { rep: 1 } }),
  ] },
  { id: "brewer", medium: "letter", from: 1900, to: 1908, lapse: 2, choices: [
    choice({ cash: 2.5 }, [4, 9], { now: { rep: -2 } }),
    choice({ cash: 1 }, [1, 3], { now: { cash: 1.2, rep: 1 } }),
    choice({}),
  ] },
  { id: "landlord", medium: "letter", from: 1900, to: 1903, lapse: 1, choices: [
    choice({ cash: -0.8 }, [1, 3], { now: { team: 4 } }),
    choice({ team: -4 }, [1, 2], { now: { cash: 1, team: 4 } }),
  ] },
  { id: "patent", medium: "memo", from: 1901, to: 1911, need: { papers: 2 }, lapse: 1, choices: [
    choice({ cash: -1 }, [3, 7], { odds: 0.5, now: { cash: 4 } }, { now: { cash: -0.8 } }),
    choice({ rep: 1 }, [5, 10], { now: { rep: 2, cash: 0.5 } }),
  ] },
  { id: "glass", medium: "letter", from: 1901, to: 1910, cast: {}, lapse: 2, choices: [
    choice({ cash: -0.8, skill: 1, tired: 6 }, [7, 12],
      { if: { who: "here" }, now: { cash: 1.5, mood: 6 } }, { now: { rep: 1 } }),
    choice({ cash: -0.5 }, [5, 8], { now: { cash: -0.6 } }),
    choice({ team: 4 }),
  ] },
  { id: "twin", medium: "telegram", from: 1902, to: 1913, need: { papers: 1 }, lapse: 0, choices: [
    choice({ rep: 1 }, [4, 8], { now: { rep: -1 } }),
    choice({ cash: -0.3 }, [1, 2], { odds: 0.7, now: { rep: 2, cash: 1.5 } }, { now: { rep: -1 } }),
  ] },
  { id: "radium", medium: "letter", from: 1906, to: 1914, lapse: 1, choices: [
    choice({ cash: 3 }, [9, 15], { now: { rep: -4, cash: -1 } }),
    choice({}),
    choice({ cash: -0.6, rep: 1 }, [5, 9], { now: { rep: 1, cash: 1 } }),
  ] },
  { id: "student", medium: "letter", from: 1900, to: 1908, lapse: 2, choices: [
    choice({ cash: -0.7 }, [6, 10], { to: "student2" }),
    choice({}, [2, 4], { now: { rep: -1, team: -5 } }),
    choice({}, [3, 6], { now: { rep: -1 } }),
  ] },
  { id: "student2", medium: "letter", lapse: 1, choices: [
    choice({ cash: -0.4 }, [3, 7], { now: { rep: 3, cash: 1 } }),
    choice({ rep: 1 }, [4, 8], { now: { rep: -3 } }),
  ] },
  { id: "cat", medium: "memo", from: 1901, to: 1912, need: { staff: 2 }, lapse: 0, choices: [
    choice({ team: 6 }, [2, 5], { now: { cash: 0.6, team: 3 } }),
    choice({ team: -4 }, [2, 5], { now: { cash: -0.6 } }),
  ] },
  { id: "sign", medium: "letter", from: 1902, to: 1910, lapse: 1, choices: [
    choice({ cash: 1.5 }, [1, 3], { now: { cash: -0.5, team: 3 } }),
    choice({}),
  ] },
  { id: "nullresult", medium: "memo", from: 1902, to: 1914, cast: {}, need: { papers: 2 }, lapse: 2, choices: [
    choice({ rep: -1, mood: 10 }, [4, 9], { now: { rep: 3, fame: 3, cash: 1 } }),
    choice({ tired: 10, mood: -4 }, [2, 3], { odds: 0.5, now: { skill: 1, rep: 1 } }, { now: { mood: -8 } }),
    choice({ mood: -10 }, [5, 9], { now: { rep: -1 } }),
  ] },
  { id: "credit", medium: "clipping", from: 1903, to: 1913, cast: {}, need: { papers: 3 }, lapse: 1, choices: [
    choice({ loyal: 3, mood: 8 }, [1, 3], { now: { rep: 1 } }),
    choice({ rep: 1, mood: -10 }, [1, 2], { if: { who: "here" }, to: "credit2" }, { now: { rep: -1 } }),
  ] },
  { id: "credit2", medium: "memo", cast: {}, lapse: 1, choices: [
    choice({ cash: -1.5, loyal: 5, mood: 12 }, [2, 4], { now: { rep: 2 } }),
    choice({ mood: -8 }, [1, 3], { now: { rep: -1 } }),
  ] },
  { id: "miners", medium: "telegram", from: 1903, to: 1914, need: { papers: 1 }, lapse: 2, choices: [
    choice({ cash: -0.8, toil: 12, rep: 1 }, [1, 3], { now: { team: 8, rep: 2, cash: 0.8 } }),
    choice({ cash: -0.3 }, [1, 2], { now: { rep: 1 } }),
    choice({}, [1, 2], { now: { team: -5 } }),
  ] },
  { id: "professor", medium: "letter", from: 1900, to: 1909, need: { papers: 1 }, lapse: 1, choices: [
    choice({ cash: 2.5 }, [3, 8], { odds: 0.5, now: { rep: -2 } }, { now: { cash: 1.5 } }),
    choice({}, [1, 3], { odds: 0.4, now: { cash: -1 } }, { now: { rep: 1 } }),
  ] },
  { id: "patron", medium: "letter", from: 1903, to: 1913, lapse: 2, choices: [
    choice({ cash: 1.5 }, [1, 3], { odds: 0.6, now: { cash: 3 } }, { now: { cash: -0.5, rep: 1 } }),
    choice({ cash: 3 }, [2, 5], { now: { rep: -3 } }),
    choice({}),
  ] },
  { id: "loan", medium: "telegram", from: 1902, to: 1914, need: { devices: 1 }, lapse: 1, choices: [
    choice({ cash: -0.5 }, [2, 6], { now: { cash: 2 } }),
    choice({}, [2, 5], { now: { rep: -1 } }),
    choice({ cash: -0.3, rep: 1 }, [1, 3], { now: { team: -3 } }),
  ] },
  { id: "coal", medium: "memo", from: 1904, to: 1913, need: { staff: 2 }, lapse: 1, choices: [
    choice({ cash: -1.2 }),
    choice({ toil: 8, team: 3 }, [1, 2], { now: { cash: 0.6 } }),
    choice({ cash: -0.6, team: 6, toil: -15 }),
  ] },
  { id: "plate", medium: "memo", from: 1901, to: 1910, cast: {}, lapse: 1, choices: [
    choice({ cash: -1, mood: 8 }, [1, 3], { odds: 0.4, now: { rep: 3, fame: 4 } }, { now: { skill: 1 } }),
    choice({ mood: -5 }, [2, 5], { odds: 0.5, now: { mood: -10, rep: -1 } }, { now: { mood: 3 } }),
  ] },
  { id: "congress", medium: "letter", from: 1904, to: 1914, cast: {}, need: { papers: 2 }, lapse: 1, choices: [
    choice({ cash: -0.6, mood: 8, fame: 2 }, [1, 4], { now: { cash: 1.5, rep: 1 } }),
    choice({ rep: 1, mood: -8 }),
  ] },
  { id: "typhoid", medium: "memo", from: 1901, to: 1912, lapse: 2, choices: [
    choice({ cash: -1.5, rep: 2 }, [1, 3], { now: { cash: 3 } }),
    choice({}, [1, 1], { odds: 0.5, now: { rep: -3, team: -6 } }, { now: { cash: 1 } }),
    choice({}),
  ] },
  { id: "comet", medium: "clipping", from: 1910, to: 1910, lapse: 2, choices: [
    choice({ rep: 1 }, [1, 1], { now: { cash: 0.5 } }),
    choice({ cash: 1.2, toil: 6 }, 1986, { now: { team: 10, rep: 1 } }),
    choice({}),
  ] },
];
