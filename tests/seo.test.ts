import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { disciplines, fields, names, pilot } from "../packages/content";
import dossiers from "../packages/content/dossiers.json";
import { historicalProfiles } from "../packages/engine";
import { futurePeople, futureStart, futureTopics } from "../packages/content/future";
import { futureWeek, lastWeek, yearAt } from "../packages/engine/career";
import { CAREER_END, COPY, FIRST_YEAR, LAST_YEAR } from "../apps/web/src/landing/copy";

const read = (file: string) => readFileSync(file, "utf8");
const site = "https://game.mikroscix.com/";
const html = read("apps/web/index.html");
const content = (key: string) => {
  const found = [...html.matchAll(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)">`, "g"))];
  expect(found, key).toHaveLength(1);
  return found[0][1];
};

describe("search engines and link previews", () => {
  it("finds one title, description and canonical address in the static page", () => {
    expect(html.match(/<title>(.*?)<\/title>/)?.[1]).toBe(COPY.title[1]);
    expect(content("description")).toBe(COPY.description[1]);
    expect(html.match(/rel="canonical" href="([^"]*)"/g)).toEqual([`rel="canonical" href="${site}"`]);
    expect(html).not.toMatch(/noindex/i);
  });

  it("has a share card with an image of the promised size", () => {
    for (const key of ["og:title", "og:description", "og:type", "og:image:alt"]) expect(content(key)).not.toBe("");
    expect(content("og:url")).toBe(site);
    expect(content("twitter:card")).toBe("summary_large_image");
    const image = content("og:image");
    expect(image).toBe(site + "assets/share.png");
    // publish.ps1 uploads PNG files from the top of dist/assets only.
    const file = "apps/web/public/assets/share.png";
    const header = readFileSync(file);
    expect(header.subarray(1, 4).toString()).toBe("PNG");
    expect([header.readUInt32BE(16), header.readUInt32BE(20)]).toEqual([1200, 630]);
    expect([content("og:image:width"), content("og:image:height")]).toEqual(["1200", "630"]);
    expect(statSync(file).size).toBeLessThan(400_000);
  });

  it("describes the game in valid JSON-LD", () => {
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    expect(data).toMatchObject({ "@type": "VideoGame", name: "ScienceManager1900", url: site });
  });

  it("is open to crawlers on the server", () => {
    const conf = read("deploy/default.conf");
    expect(conf).not.toMatch(/X-Robots-Tag|noindex/i);
    expect(conf).toContain("location = /robots.txt");
    expect(conf).toContain("Sitemap: https://$host/sitemap.xml");
    expect(conf).toContain("<loc>https://$host/</loc>");
    // An add_header inside a location would drop the inherited security headers.
    expect(conf.slice(conf.indexOf("location"))).not.toContain("add_header");
  });
});

describe("public claims match the game", () => {
  const readme = { en: read("README.md"), tr: read("README.tr.md") };

  it("gives the career's real years", () => {
    expect([FIRST_YEAR, LAST_YEAR, CAREER_END]).toEqual([yearAt(0), yearAt(lastWeek), yearAt(futureWeek)]);
    const years = String(LAST_YEAR - FIRST_YEAR + 1);
    for (const text of [...COPY.heroB, readme.en, readme.tr, html]) expect(text).toContain(years);
    expect(readme.en).toContain(futureTopics.length.toLocaleString("en-US"));
    expect(readme.tr).toContain(futureTopics.length.toLocaleString("tr-TR"));
    for (const text of [readme.en, readme.tr]) {
      expect(text).toContain("1900 → 2100");
      expect(text).toContain(String(futurePeople.length));
    }
  });

  it("gives real counts of fields, questions, scientists and scenarios", () => {
    const questions = { tr: futureStart.toLocaleString("tr-TR"), en: futureStart.toLocaleString("en-US") };
    expect(COPY.fieldsKicker[0]).toBe(`${disciplines.length} bilim dalı · ${questions.tr} araştırma sorusu`);
    expect(COPY.fieldsKicker[1]).toBe(`${disciplines.length} branches of science · ${questions.en} research questions`);
    expect(COPY.description[0]).toContain(questions.tr);
    expect(COPY.description[1]).toContain(questions.en);
    expect(readme.tr).toContain(`<b>${questions.tr}</b>`);
    expect(readme.en).toContain(`<b>${questions.en}</b>`);
    // People of the 1800s are in the archive but can never be hired. Two people
    // appear under two spellings, so the texts give a rounded number.
    const hireable = new Set(historicalProfiles.filter((p) => p.end >= FIRST_YEAR).map((p) => p.name));
    expect(hireable.size - 2).toBeGreaterThan(280);
    expect(COPY.peopleKicker[1]).toContain("280");
    expect(readme.en).toContain("<b>280+</b>");
    const scenarios = String(dossiers.scenarios.length);
    for (const text of [...COPY.erasText, readme.en, readme.tr]) expect(text).toContain(scenarios);
  });

  it("names exactly the fields a career can start with", () => {
    const starting = (text: string) => text.toLocaleLowerCase("tr").split(/[.;]/).find((s) => /başlarsın/.test(s))!;
    for (const text of [COPY.fieldsNote[0], readme.tr.slice(readme.tr.indexOf("Fizik, kimya, biyoloji"))])
      for (const code of disciplines) {
        const name = names[code].split("|")[0].toLocaleLowerCase("tr");
        expect(starting(text).includes(name.slice(0, -1)), name).toBe(fields.includes(code));
      }
  });
});
