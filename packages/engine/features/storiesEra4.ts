import { choice, type StoryScene } from "./storiesRules";

/** 1986–2026. */
export const era4: StoryScene[] = [
  { id: "miracle", medium: "clipping", from: 1986, to: 1991, need: { papers: 3 }, lapse: 2, choices: [
    choice({ cash: 2.5 }, [1, 2], { now: { rep: -4 } }),
    choice({ cash: -0.8 }, [1, 2], { now: { rep: 3 } }),
    choice({}),
  ] },
  { id: "series", medium: "letter", from: 1990, to: 1994, lapse: 2, choices: [
    choice({ cash: -2.5 }, [3, 7], { now: { rep: 3, cash: 2 } }),
    choice({ cash: -0.8 }, [2, 4], { now: { rep: -1 } }),
    choice({}, [3, 6], { now: { team: -3 } }),
  ] },
  { id: "coffee", medium: "email", from: 1994, to: 2000, cast: {}, lapse: 0, choices: [
    choice({ mood: 8 }, [2, 5], { now: { cash: 1, team: 5 } }),
    choice({ mood: -8 }, [3, 6], { now: { cash: -0.8 } }),
  ] },
  { id: "millennium", medium: "memo", from: 1999, to: 1999, lapse: 1, choices: [
    choice({ cash: -1.2 }, 2000, { now: { team: 2 } }),
    choice({ toil: 8 }, 2000, { now: { team: 7 } }),
  ] },
  { id: "rawdata", medium: "email", from: 2001, to: 2013, need: { papers: 3 }, lapse: 1, choices: [
    choice({ cash: -0.5, toil: 6 }, [1, 2], { to: "rawdata2" }),
    choice({}, [2, 5], { now: { rep: -3 } }),
  ] },
  { id: "rawdata2", medium: "email", lapse: 1, choices: [
    choice({ cash: -0.4, rep: -1 }, [2, 5], { now: { rep: 4 } }),
    choice({}, [1, 3], { now: { rep: -4 } }),
  ] },
  { id: "donor", medium: "letter", from: 2000, to: 2015, lapse: 2, choices: [
    choice({ cash: 5 }, [4, 9], { odds: 0.6, now: { rep: -4, cash: -2 } }, { now: { cash: 2 } }),
    choice({ cash: 2 }, [4, 9], { now: { rep: 1 } }),
    choice({}),
  ] },
  { id: "freezer", medium: "email", from: 2002, to: 2022, need: { devices: 1 }, lapse: 2, choices: [
    choice({ cash: -1, toil: 10 }, [3, 8], { now: { cash: 2.5, rep: 1 } }),
    choice({ cash: -0.4 }, [3, 8], { now: { cash: -1.5 } }),
    choice({}, [1, 3], { now: { cash: -2.5, team: -5 } }),
  ] },
  { id: "salami", medium: "email", from: 2005, to: 2014, cast: {}, lapse: 1, choices: [
    choice({ cash: 2, mood: -4 }, [3, 5], { now: { cash: -1.5, rep: -1 } }),
    choice({ mood: 6 }, [3, 6], { now: { rep: 3, fame: 3 } }),
  ] },
  { id: "volunteers", medium: "email", from: 2007, to: 2018, lapse: 1, choices: [
    choice({ team: 3 }, [2, 4], { now: { cash: 1.5, rep: 1 } }),
    choice({}, [2, 4], { now: { cash: -0.8 } }),
  ] },
  { id: "replica", medium: "email", from: 2011, to: 2018, cast: {}, need: { papers: 3 }, lapse: 2, choices: [
    choice({ cash: -1 }, [1, 2], { odds: 0.5, now: { rep: 4, fame: 2 } }, { now: { rep: 1, skill: 1 } }),
    choice({ mood: 4 }, [1, 3], { now: { rep: -4 } }),
    choice({ mood: -5 }, [1, 3], { now: { rep: -1 } }),
  ] },
  { id: "preprint", medium: "email", from: 2014, to: 2022, cast: {}, lapse: 1, choices: [
    choice({ mood: 8 }, [1, 1], { odds: 0.6, now: { rep: 2 } }, { now: { rep: -1, skill: 1 } }),
    choice({ mood: -6 }, [1, 1], { odds: 0.5, now: { rep: -2, mood: -6 } }, { now: { rep: 1 } }),
  ] },
  { id: "pandemic", medium: "email", from: 2020, to: 2020, lapse: 1, choices: [
    choice({ cash: 1, rep: 2, toil: 20 }, [1, 2], { now: { rep: 1, team: 8 } }),
    choice({ team: 4 }, [1, 2], { now: { cash: 1 } }),
    choice({ rep: 2 }, [1, 1], { now: { rep: -5 } }),
  ] },
  { id: "assistant", medium: "email", from: 2023, to: 2025, cast: {}, lapse: 1, choices: [
    choice({ cash: -0.5, tired: 8 }, [1, 1], { now: { rep: 2, skill: 1 } }),
    choice({ mood: -8 }, [1, 1], { now: { rep: 1, team: -3 } }),
    choice({}, [1, 1], { odds: 0.6, now: { rep: -5 } }, { now: { team: -2 } }),
  ] },
  { id: "corpus", medium: "email", from: 2024, to: 2025, need: { papers: 5 }, lapse: 2, choices: [
    choice({ cash: 5 }, [1, 1], { now: { rep: -2 } }),
    choice({ cash: -1, rep: 2 }, [1, 1], { now: { rep: 2, team: 6 } }),
    choice({}),
  ] },
];
