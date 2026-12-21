import { describe, expect, test } from "vitest";
import { runwayTone } from "../apps/web/src/game/runwayTone";
import { lessonStep } from "../apps/web/src/game/lessonStep";

describe("runway colour thresholds", () => {
  test("two weeks or less is red", () => {
    expect(runwayTone(0)).toBe("danger");
    expect(runwayTone(1)).toBe("danger");
    expect(runwayTone(2)).toBe("danger");
  });
  test("three to six weeks is amber", () => {
    for (const w of [3, 4, 5, 6]) expect(runwayTone(w)).toBe("warn");
  });
  test("seven weeks or more is green", () => {
    expect(runwayTone(7)).toBe("ok");
    expect(runwayTone(95)).toBe("ok");
  });
  test("no weekly burn means an unlimited runway", () => {
    expect(runwayTone(null)).toBe("ok");
  });
});

describe("first paper guide steps", () => {
  const base = { done: false, evidenceSeen: false, submitting: false };
  test("no project yet is step 1", () => {
    expect(lessonStep(base)).toBe(1);
  });
  test("a started project without readings is step 2", () => {
    expect(lessonStep({ ...base, project: { status: "active", readings: 0 } })).toBe(2);
  });
  test("the first reading opens the evidence step until it is read", () => {
    const project = { status: "active", readings: 1 };
    expect(lessonStep({ ...base, project })).toBe(3);
    expect(lessonStep({ ...base, project, evidenceSeen: true })).toBe(4);
    expect(lessonStep({ ...base, project, evidenceSeen: true, strengthening: true })).toBe(3);
  });
  test("submission, review and publication are steps 5 to 7", () => {
    const project = { status: "active", readings: 4 };
    expect(lessonStep({ ...base, project, submitting: true })).toBe(5);
    expect(lessonStep({ ...base, project: { status: "review", readings: 4 } })).toBe(6);
    expect(lessonStep({ ...base, project, done: true })).toBe(7);
  });
  test("a revision request returns to collecting or resubmitting", () => {
    const project = { status: "revision", readings: 4 };
    expect(lessonStep({ ...base, project })).toBe(4);
    expect(lessonStep({ ...base, project, submitting: true })).toBe(5);
  });
});

describe("Grafik text has no circumflex letters", () => {
  test("device and label names are flattened", async () => {
    const { noCircumflex } = await import("../apps/web/src/game/plainText");
    expect(noCircumflex("1. Prizma tezg\u00e2h\u0131")).toBe("1. Prizma tezgah\u0131");
    expect(noCircumflex("Tarih\u00ee referans")).toBe("Tarihi referans");
  });
});
