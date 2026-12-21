import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { reputationParts, type Level, type ReputationPart } from "../game/reputation";
import { Card, Chip } from "./ui";

const TITLE: Record<ReputationPart["key"], string> = {
  productivity: "Verimlilik|Productivity",
  recognition: "Tanınma|Recognition",
  impact: "Etki|Impact",
  finance: "Mali sürdürülebilirlik|Financial sustainability",
};
const BASIS: Record<ReputationPart["key"], string> = {
  productivity: "Yayımlanan makale|Papers published",
  recognition: "Öncelik, doğrulama ve ödül|Priority, verification and prizes",
  impact: "Alınan atıf|Citations received",
  finance: "Nakit ömrü|Cash runway",
};
const LEVEL: Record<Level, [string, "success" | "neutral" | "warning"]> = {
  strong: ["Güçlü|Strong", "success"],
  even: ["Rakiplerle benzer|On a par", "neutral"],
  weak: ["Zayıf|Weak", "warning"],
};
const FINANCE: Record<Level, string> = {
  strong: "Sağlam|Sound",
  even: "Yeterli|Adequate",
  weak: "Kırılgan|Fragile",
};

/** Reputation split into its four parts, compared with rivals' public record. */
export function ReputationParts() {
  const { view: v } = useView();
  const { pick, num, t } = useI18n();
  const parts = reputationParts(v);
  return (
    <Card title={pick("İtibarın bileşenleri|Parts of reputation")}>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">{pick("Bileşen|Part")}</th>
              <th scope="col">{pick("Dayanak|Basis")}</th>
              <th scope="col" className="num">{pick("Siz|You")}</th>
              <th scope="col" className="num">{pick("Rakip ortalaması|Rival average")}</th>
              <th scope="col">{pick("Düzey|Level")}</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.key}>
                <th scope="row">{pick(TITLE[p.key])}</th>
                <td>{pick(BASIS[p.key])}</td>
                <td className="num mono">
                  {p.key === "finance"
                    ? Number.isFinite(p.own)
                      ? t("common.weeks", { n: p.own })
                      : "—"
                    : p.own}
                </td>
                <td className="num mono">
                  {p.rivals === undefined ? "—" : num(p.rivals, 1)}
                </td>
                <td>
                  <Chip tone={LEVEL[p.level][1]}>
                    {pick(p.key === "finance" ? FINANCE[p.level] : LEVEL[p.level][0])}
                  </Chip>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        {pick(
          "Rakipler için yalnız yayımlanmış makaleler, atıflar ve ödüller gibi kamuya açık bilgiler kullanılır.|Rivals are judged only on public records: published papers, citations and prizes.",
        )}
      </p>
    </Card>
  );
}
