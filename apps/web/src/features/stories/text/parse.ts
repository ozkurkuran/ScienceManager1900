/** One scene in one language; `later` holds the consequence texts of a choice. */
export type StoryText = {
  title: string;
  body: string;
  choices: { label: string; done: string; later: string[] }[];
};

/**
 * Reads the plain story format: "# id", title, situation, then for each choice
 * "> label", "= result" and one "~ consequence" per branch that ends the story.
 */
export function parseStories(...parts: string[]): Record<string, StoryText> {
  const out: Record<string, StoryText> = {};
  for (const scene of parts.join("\n").split(/^# /m).slice(1)) {
    const [id, title, body, ...rest] = scene.trim().split("\n");
    const text: StoryText = { title, body, choices: [] };
    for (const line of rest) {
      const value = line.slice(2);
      if (line[0] === ">") text.choices.push({ label: value, done: "", later: [] });
      else if (line[0] === "=") text.choices.at(-1)!.done = value;
      else text.choices.at(-1)!.later.push(value);
    }
    out[id] = text;
  }
  return out;
}
