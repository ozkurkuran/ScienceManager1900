import type { Lab } from "../contracts";
import { wingSaving } from "./wings";
// Edition 2 society (tools/context.py): journals, communication, ethics, public
// opinion, patents and famous errors, each from its research report. Every rule
// takes `dated` so classic and pre-edition careers keep their old behaviour.
import { b, edition, history, pilot } from "../content";

const rules = edition.society;
const series = history.society;
const at = <T>(values: T[], year: number) =>
  values[Math.min(values.length - 1, Math.max(0, year - history.first))];

/** JRN: review takes longer while few journals exist, shorter as they multiply. */
export const reviewFactor = (year: number) =>
  Math.max(
    rules.reviewMin,
    rules.reviewBase -
      (rules.reviewSpan * at(series.journals, year)) / series.journalTotal,
  );
export const reviewWeeks = (j: number, dated = false, year = 1900) =>
  dated
    ? Math.max(1, Math.round(b.review[j] * reviewFactor(year)))
    : b.review[j];

/** INF: weeks before a rival's paper reaches you; faster media shorten it. */
export const literatureLag = (dated = false, year = 1900) =>
  dated ? 1 + Math.round(rules.lagSpan * (1 - at(series.info, year) / 100)) : 2;

/** ETH: human and animal research carries the compliance load of its time. */
export const ethicsLoad = (year: number) => at(series.ethics, year);
export const ethicsRule = (year: number) => at(series.rule, year);
export const ethicsFactor = (field: string, dated = false, year = 1900) =>
  dated && rules.humanFields.includes(field)
    ? 1 + ethicsLoad(year) / rules.ethicsScale
    : 1;

/** ETH: a topic's setup cost with its field's compliance load. */
export const topicSetup = (
  science: boolean | undefined,
  q: number,
  dated = false,
  year = 1900,
  lab?: Lab,
) =>
  science
    ? Math.round(
        pilot[q].cost * ethicsFactor(pilot[q].key.slice(0, 3), dated, year),
      ) - wingSaving(lab, q)
    : 0;

/** SOC: public opinion of science moves annual support a little. */
export const opinion = (year: number) => at(series.opinion, year);
export const opinionCause = (year: number) => at(series.cause, year);
export const opinionFactor = (dated = false, year = 1900) =>
  dated ? 1 + opinion(year) / rules.opinionScale : 1;

/** PAT: strong recent patent regimes raise royalties, open ones lower them. */
export const patentRegime = (year: number) => at(series.patent, year);
export const patentFactor = (dated = false, year = 1900) =>
  dated ? rules.patentBase + patentRegime(year) / rules.patentScale : 1;

/** FAIL: famous errors of a field running in this year. */
export const misconceptions = (field: string, year: number) =>
  series.misconceptions.filter(
    (m) => m.field === field && m.start <= year && year <= m.end,
  );
/** FAIL: while an error runs in a field, its systematic bias misleads more. */
export const biasFactor = (field: string, dated = false, year = 1900) =>
  dated
    ? 1 +
      Math.max(0, ...misconceptions(field, year).map((m) => m.allure)) /
        rules.failScale
    : 1;
