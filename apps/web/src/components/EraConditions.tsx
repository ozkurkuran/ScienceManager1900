import { disciplines } from "../../../../packages/content";
import {
  ethicsLoad,
  ethicsRule,
  literatureLag,
  misconceptions,
  opinion,
  opinionCause,
  patentRegime,
  yearAt,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { reviewTime } from "../game/selectors";
import { useI18n } from "../i18n";
import { Card, KeyValue } from "./ui";

/** Thresholds that turn a report value into a qualitative word. */
const ETHICS_MODERATE = 40;
const ETHICS_HEAVY = 70;
const OPINION_SWING = 20;
const PATENT_STRONG = 65;
const PATENT_OPEN = 35;

/**
 * Edition 2: what the year's journals, communication, ethics rules, public
 * opinion, patent regime and famous errors mean for the institute.
 */
export function EraConditions() {
  const { view: v } = useView();
  const { pick, t } = useI18n();
  const year = yearAt(v.t);
  const load = ethicsLoad(year);
  const mood = opinion(year);
  const patent = patentRegime(year);
  const own = (v.departments ?? []).map((d) => disciplines[d]);
  const errors = own.flatMap((f) => misconceptions(f, year));
  const rows: [string, string][] = [
    [
      pick("Dergiler|Journals"),
      pick(
        "Hakem süresi {w} hafta; dergiler çoğaldıkça kısalır.|Review takes {w} weeks; it shortens as journals multiply.",
      ).replace("{w}", [0, 1, 2].map((j) => reviewTime(v, j)).join(" / ")),
    ],
    [
      pick("Bilgi akışı|Communication"),
      pick(
        "Rakiplerin yayınlarını {n} hafta sonra öğrenirsin.|Rival papers reach you after {n} weeks.",
      ).replace("{n}", String(literatureLag(true, year))),
    ],
    [
      pick("Araştırma etiği|Research ethics"),
      pick(
        load >= ETHICS_HEAVY
          ? "Ağır uyum yükü: biyoloji ve tıp projelerinin kurulumu belirgin pahalı.|Heavy compliance: biology and medicine projects cost clearly more to set up."
          : load >= ETHICS_MODERATE
            ? "Orta uyum yükü: biyoloji ve tıp projelerinin kurulumu biraz pahalı.|Moderate compliance: biology and medicine projects cost a little more to set up."
            : "Hafif uyum yükü: biyoloji ve tıp projelerine küçük bir ek gider.|Light compliance: a small extra setup cost for biology and medicine.",
      ) + (ethicsRule(year) ? " · " + ethicsRule(year) : ""),
    ],
    [
      pick("Kamuoyu|Public opinion"),
      pick(
        mood > OPINION_SWING
          ? "Olumlu: yıllık destek biraz artar.|Favourable: annual support rises a little."
          : mood < -OPINION_SWING
            ? "Olumsuz: yıllık destek biraz azalır.|Unfavourable: annual support falls a little."
            : "Nötr: yıllık destek etkilenmez.|Neutral: annual support is unaffected.",
      ) + (opinionCause(year) ? " · " + opinionCause(year) : ""),
    ],
    [
      pick("Patent iklimi|Patent climate"),
      pick(
        patent >= PATENT_STRONG
          ? "Güçlü koruma: yayın telifleri artar.|Strong protection: paper royalties rise."
          : patent <= PATENT_OPEN
            ? "Açık erişim eğilimi: yayın telifleri azalır.|Open access trend: paper royalties fall."
            : "Dengeli: yayın telifleri olağan.|Balanced: paper royalties are normal.",
      ),
    ],
    ...errors.map((m): [string, string] => [
      pick("Dönemin yanılgısı|Error of the day"),
      m.label +
        " · " +
        pick(
          "Bu dalda ölçümler daha yanıltıcı olabilir; tekrar ve doğrulama önemli.|Readings in this field can mislead more; replication and verification matter.",
        ),
    ]),
  ];
  return (
    <Card title={t("era.title")}>
      <KeyValue rows={rows} />
    </Card>
  );
}
