import { useEffect, useRef, useState } from "react";
import { Award, Mail, Landmark } from "lucide-react";
import { useView } from "../../game/client";
import { type Milestone, milestones } from "../../game/milestonesUI";
import { useI18n } from "../../i18n";
import { NewsItem } from "../../screens/common";
import { Link } from "../../router";
import { NextResearchLink } from "../../components/Guide";
export function Events() {
  const { view: v, setSpeed } = useView(),
    { pick, t, day } = useI18n();
  const previous = useRef(v),
    dialog = useRef<HTMLDialogElement>(null);
  const [queue, change] = useState<Milestone[]>([]);
  const event = queue[0];
  useEffect(() => {
    if (previous.current === v) return;
    const items = milestones(previous.current, v);
    previous.current = v;
    if (items.length) {
      setSpeed(0);
      change((old) => [...old, ...items]);
    }
  }, [v, setSpeed]);
  useEffect(() => {
    const el = dialog.current;
    if (!event || !el) return;
    el.showModal();
    return () => el.close();
  }, [event]);
  if (!event) return null;
  const cash = event.kind === "OlayNakit";
  const Icon = cash ? Landmark : event.kind === "OlayKabul" ? Award : Mail;
  return (
    <dialog
      ref={dialog}
      className="g-event"
      data-event={event.kind}
      aria-labelledby="event-title"
      onCancel={(e) => {
        e.preventDefault();
        change((q) => q.slice(1));
      }}
    >
      <article>
        <Icon size={50} aria-hidden />
        <p>{day(v.t)}</p>
        <h1 id="event-title">
          {cash
            ? pick("Nakit uyarısı|Cash warning")
            : event.kind === "OlayKabul"
              ? event.first
                ? pick("İlk makale kabul edildi|First paper accepted")
                : pick("Makalen yayımlandı|Your paper is published")
              : event.kind === "OlayRakip"
                ? pick("Rakip kurum önce yayımladı|A rival published first")
                : t("nav.inbox")}
        </h1>
        {cash ? (
          <p>
            {t("stat.runway")} · {t("common.approxWeeks", { n: event.weeks })}
          </p>
        ) : (
          <>
            <NewsItem n={event.news} />
            {event.kind === "OlayRakip" && (
              <p>
                {event.news.arrival - event.news.t}{" "}
                {pick("hafta gecikmeli|weeks delayed")}
              </p>
            )}
          </>
        )}
        <div className="row">
          <button className="btn" onClick={() => change((q) => q.slice(1))}>
            {pick("Kapat|Close")}
          </button>
          <span onClick={() => change((q) => q.slice(1))}>
            {event.kind === "OlayKabul" ? (
              <NextResearchLink className="btn btn-primary" />
            ) : (
              <Link className="btn btn-primary" to={cash ? "/finance" : "/inbox"}>
                {t(cash ? "nav.finance" : "nav.inbox")}
              </Link>
            )}
          </span>
        </div>
      </article>
    </dialog>
  );
}
