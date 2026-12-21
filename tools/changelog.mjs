import { readFileSync, writeFileSync } from "node:fs";

const releases = JSON.parse(
  readFileSync(
    new URL("../apps/web/src/releases.json", import.meta.url),
    "utf8",
  ),
);
const lines = [
  "# Değişiklik günlüğü",
  "",
  "[Planlanan çalışmalar](PLANNING.md) · [Sürüm yayınlama](docs/DEVELOPMENT.md#sürüm-ve-değişiklik-günlüğü)",
  "",
  "<!-- apps/web/src/releases.json üzerinden npm run changelog ile üretilir. -->",
];
for (const { version, name, releasedAt, changes } of releases) {
  if (!name?.[0]?.trim() || !name[1]?.trim())
    throw new Error(`v${version} için Türkçe ve İngilizce sürüm adı gerekli.`);
  lines.push(
    "",
    `## v${version} · ${name[0]}`,
    "",
    releasedAt.replace("T", " "),
    "",
    ...changes.map(([tr]) => `- ${tr}`),
    "",
    "<details>",
    `<summary>English · ${name[1]}</summary>`,
    "",
    ...changes.map(([, en]) => `- ${en}`),
    "",
    "</details>",
  );
}
writeFileSync(
  new URL("../CHANGELOG.md", import.meta.url),
  lines.join("\n") + "\n",
);
