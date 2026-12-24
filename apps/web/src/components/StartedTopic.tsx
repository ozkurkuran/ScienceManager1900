import { pilot } from "../../../../packages/content";
import { useView } from "../game/client";
import { openTopics, upcomingTopics } from "../game/nextTopics";
import { format, useI18n } from "../i18n";
import { Link } from "../router";
import { ProjectStatus, useNames } from "../screens/common";
import { FictionMark } from "../features/chapters/FictionMark";

/**
 * "New research" on a topic that already has a project: say where the work
 * is, what the player can do while it runs, and when the next topic opens.
 */
export function StartedTopicGuide({
  q,
  onSelect,
}: {
  q: number;
  onSelect: (q: number) => void;
}) {
  const { view: v, acts } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const p = v.lab.projects.find((x) => x.q === q);
  if (!p) return null;
  const target = v.science ? pilot[q].review : 2;
  const canSubmit = acts.some((c) => c.type === "submit" && c.q === q);
  const others = openTopics(v);
  const upcoming = others.length ? [] : upcomingTopics(v);
  const project = "/research/" + q;
  const now = canSubmit
    ? pick(
        "Veri hedefi tutuyor: projeyi bir dergiye gönderebilirsin.|The data target is met: you can submit the project to a journal.",
      )
    : p.status === "paused"
      ? pick("Proje duraklatıldı; sürdürmezsen veri gelmez.|The project is paused; no data arrives until you resume it.")
      : p.status === "active"
        ? format(
            pick(
              "Ölçümler her hafta kendiliğinden ilerler: {n}/{target} sonuç. Hedefe ulaşınca makale gönderme açılır.|Readings progress on their own each week: {n}/{target} results. Submitting opens when the target is met.",
            ),
            { n: p.data.length, target },
          )
        : null;
  return (
    <div className="started-topic" data-started-topic="">
      <p className="started-topic-head">
        <ProjectStatus p={p} />{" "}
        <b>{pick("Bu konuda projen zaten var.|You already have a project on this topic.")}</b>
      </p>
      {now && <p>{now}</p>}
      <p>
        <Link className="btn btn-primary" to={project}>
          {canSubmit ? pick("Projeye git · Makale gönder →|Go to project · Submit →") : pick("Projeye git →|Go to project →")}
        </Link>
      </p>
      {others.length > 0 ? (
        <>
          <p className="started-topic-label">{pick("Başlatabileceğin konular|Topics you can start")}</p>
          <ul className="started-topic-list">
            {others.map((i) => (
              <li key={i}>
                <button type="button" className="btn" onClick={() => onSelect(i)}>
                  {names.topic(i)} <FictionMark q={i} />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="started-topic-label">
            {pick("Şu an başlatılabilecek başka konu yok.|No other topic can be started right now.")}
          </p>
          {upcoming.length > 0 && (
            <ul className="started-topic-list">
              {upcoming.map((u) => (
                <li key={u.q}>
                  {names.topic(u.q)} <FictionMark q={u.q} /> ·{" "}
                  {format(pick("açılış en geç {year}|opens by {year} at the latest"), { year: u.year })}
                </li>
              ))}
            </ul>
          )}
          <p className="hint">
            {pick(
              "Yayımlanan makaleler (seninki ya da rakiplerin) yeni konuları daha erken açabilir.|Published papers (yours or rivals’) can open new topics sooner.",
            )}
          </p>
        </>
      )}
      <p className="started-topic-label">{pick("Proje sürerken|While the project runs")}</p>
      <ul className="started-topic-list">
        <li>
          <Link to="/staff">{pick("Araştırmacı işe al|Hire a researcher")}</Link>
          {" — "}
          {pick(
            "her proje boşta bir araştırmacı ister; ikinci konu için ikinci kişi gerekir.|each project needs a free researcher; a second topic needs a second person.",
          )}
        </li>
        <li>
          <Link to="/devices/market">{pick("Cihaz al|Buy a device")}</Link>
          {" — "}
          {pick(
            "daha iyi cihaz ölçüm belirsizliğini düşürür, karşılaştırmalı yöntemi açar.|a better device lowers uncertainty and unlocks the comparative method.",
          )}
        </li>
        <li>
          <Link to="/finance/funds">{pick("Fon başvurusu|Apply for funds")}</Link>
          {" — "}
          {pick("nakit ömrünü uzatır.|extends your cash runway.")}
        </li>
      </ul>
    </div>
  );
}
