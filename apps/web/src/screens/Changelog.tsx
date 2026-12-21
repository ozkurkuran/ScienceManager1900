import releases from "../releases.json";
import { LANGUAGE_META, useI18n } from "../i18n";
import { Card, PageHeader } from "../components/ui";

export function Changelog() {
  const { lang, t, pick } = useI18n();
  const locale = LANGUAGE_META[lang].locale;
  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "Europe/Istanbul",
  });
  return (
    <>
      <PageHeader
        label={pick("Sürüm geçmişi|Release history")}
        title={t("nav.changelog")}
        purpose={pick(
          "Yayın saatleri Türkiye saatine göre gösterilir.|Release times are shown in Türkiye time.",
        )}
      />
      {releases.map(({ version, name, releasedAt, changes }) => (
        <Card
          key={version}
          title={`v${version} · ${name[lang === "tr" ? 0 : 1]}`}
        >
          <time className="muted" dateTime={releasedAt}>
            {format.format(new Date(releasedAt))} (UTC+03:00)
          </time>
          <ul>
            {changes.map(([tr, en]) => (
              <li key={tr}>{lang === "tr" ? tr : en}</li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
