import { Award, CheckCircle2, GraduationCap } from "lucide-react";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { goalRecord, replicationTopic, type Chapter } from "../game/goals";
import { useNames } from "./common";
import { Link } from "../router";
import { Card, Chip, PageHeader } from "../components/ui";
import { ChapterHistory, ChapterPanel, chaptersSince } from "../features/chapters";
import { yearAt } from "../../../../packages/engine";

type RecordBook = ReturnType<typeof goalRecord>;
function useAdvice() {
  const { view: v, acts } = useView(),
    { pick: x, day } = useI18n(),
    names = useNames();
  const l = v.lab,
    s = l.institute;
  const pending = s.events.find((e) => !e.outcome && e.kind === "meeting");
  const letter = s.events.find((e) => !e.outcome && e.kind === "letter");
  const available = (type: string) => acts.some((a) => a.type === type);
  return (id: Chapter) => {
    const say = (text: string, path: string, label: string) => ({
      body: x(text),
      path,
      label: x(label),
    });
    switch (id) {
      case "paper": {
        const p = l.projects.find((p) => p.status !== "published");
        return p
          ? say(
              "Projeni aç. Ölçüm hedefini tamamla, makaleyi gönder ve hakem kararını bekle. İlk hedef kabul edilen bir yayın.|Open your project. Meet the reading target, submit and await review. Your goal is an accepted paper.",
              "/research/" + p.q,
              "Projeye dön|Resume project",
            )
          : say(
              "İlk çalışmanı mevcut ekiple başlat. Ana ekrandaki rehber ölçümden hakem kararına kadar yanında olacak.|Start with your current team. The home guide will walk you through collection and review.",
              "/",
              "Rehbere dön|Open guide",
            );
      }
      case "grant":
        return available("grant")
          ? say(
              "Fonlar ekranında açık çağrıya başvur. Kazanırsan tutar kasaya hemen geçer. Ret alırsan yeni başvuru tarihine bak.|Apply to an open call. Funding arrives immediately upon acceptance. If declined, check the next application date.",
              "/finance/funds",
              "Fonlara başvur|Apply for funding",
            )
          : say(
              `Temel fon için ${day(l.grants[0])} tarihini bekle. Bu sürede yeni harcamalara dikkat et.|The basic grant reopens on ${day(l.grants[0])}. Watch expenses in the meantime.`,
              "/finance",
              "Bütçeyi kontrol et|Check budget",
            );
      case "hire":
        return say(
          "Bir aday seçmeden önce işe giriş giderini ve haftalık maaşı karşılaştır. Yeni çalışanı aktif projeye atayabilir veya ikinci bir araştırma başlatabilirsin.|Compare hiring cost and weekly pay. Assign the new scientist to a project or start a second study.",
          "/staff",
          "Adaylara bak|Review candidates",
        );
      case "verify": {
        const q = replicationTopic(v);
        if (q === undefined)
          return say(
            "Dallarında henüz tekrarlayabileceğin bir yayın yok. Rakiplerin olumlu bulgularını takip et. Beklerken diğer hedeflere geçebilirsin.|No eligible paper in your fields yet. Watch for positive findings from rivals. You can pursue other goals meanwhile.",
            "/literature",
            "Literatürü tara|Browse literature",
          );
        return say(
          `“${names.topic(q)}” için bir rakip destekleyici sonuç yayımladı. Aynı soruyu kendi ölçümlerinle sına. Ortak veriler çıkarıldığında da bulguyu destekleyen bir makale yayımlaman gerekiyor.|A rival reported support for “${names.topic(q)}”. Test the same question with your own readings. Publish a result that still supports the finding without shared data.`,
          l.projects.some((p) => p.q === q)
            ? "/research/" + q
            : "/research/new/" + q,
          "Çalışmayı incele|Inspect study",
        );
      }
      case "meeting":
        return pending
          ? say(
              `Kaydın hazır. ${day(pending.due)} tarihinde katılım işlenecek. O zamana kadar araştırmayı sürdürebilirsin.|Registered. Attendance counts on ${day(pending.due)}. Continue your research until then.`,
              "/",
              "Haftaları ilerlet|Return to desk",
            )
          : say(
              "Bir katılımcı seçip konferansa kaydol. Toplantı günü katılımın sayılır. Sunum için aynı alanda ölçüm yapmış, henüz yayımlanmamış bir projenin ekip üyesini gönder.|Register a delegate. Attendance counts on the meeting date. For a talk, send a team member with data on an unpublished project in the matching field.",
              "/congress",
              "Konferansı incele|View conference",
            );
      case "partner":
        return letter
          ? say(
              `Mektubun yanıtı ${day(letter.due)} tarihinde gelecek. Olumsuz yanıt alırsan farklı bir kurum dene.|Expect a reply on ${day(letter.due)}. If declined, try another institute.`,
              "/",
              "Masaya dön|Return to desk",
            )
          : say(
              "Bir araştırmacı ve yabancı kurum seçip mektup gönder. Ortaklığın kurulması için kabul yanıtı gerekiyor. İş birliği 52 hafta sürer.|Choose a scientist and a foreign institute, then send a letter. Acceptance starts a 52-week partnership.",
              "/network",
              "Mektup yaz|Write a letter",
            );
      case "wing":
        return s.construction
          ? say(
              `Yeni kanat ${day(s.construction)} tarihinde açılacak. Artan bakım giderlerini şimdiden bütçede kontrol et.|The wing opens on ${day(s.construction)}. Check your forecast for the extra upkeep.`,
              "/finance",
              "Bütçeye bak|Review finances",
            )
          : say(
              "Önce inşaat bedelini ve ek bakım giderini incele. Bütçen uygunsa kampüste bir kanat inşa et. Açılış sekiz hafta sürer.|Review construction costs and extra upkeep. If affordable, build a campus wing. It opens in eight weeks.",
              "/campus",
              "Kampüsü incele|Review campus",
            );
      case "prize":
        return say(
          "Yıl sonu jürisi en az iki hafta önce yayımlanan çalışmaları değerlendirir. Farklı hata grupları, seçici dergi ve bağımsız doğrulama puan kazandırır. Ödül garanti değildir.|The year-end jury considers work published at least two weeks earlier. Multiple error groups, selective journals and verification improve the score. Winning is uncertain.",
          "/honors",
          "Jüriyi incele|Review jury",
        );
    }
  };
}

function Advisor({ book }: { book: RecordBook }) {
  const { view: v } = useView(),
    { pick: x, day } = useI18n(),
    advice = useAdvice();
  if (v.over) return null;
  const broken = v.lab.projects.find(
    (p) => p.status === "active" && v.lab.devices[p.d]?.broken,
  );
  const a =
    book.deficit !== undefined
      ? {
          body: x(
            `Önce kasayı koruyalım. Mevcut giderlerle ${day(book.deficit)} tarihinde açık bekliyorum. Yeni işe alım ve inşaatı beklet.|Protect cash first. Current costs predict a shortfall on ${day(book.deficit)}. Hold off on recruitment and construction.`,
          ),
          path: "/finance",
          label: x("Finansı aç|Open finances"),
        }
      : broken
        ? {
            body: x(
              "Arızalı cihaz araştırmayı durdurdu. Önce onarım seçeneklerine bakalım.|A broken device has halted research. Check repair options first.",
            ),
            path: "/devices/workshop",
            label: x("Atölyeye git|Visit workshop"),
          }
        : book.next
          ? advice(book.next.id)
          : null;
  return (
    <div className="mentor">
      <strong>
        <GraduationCap size={18} />
        {x("Dr. Bilge|Dr. Sage")} ·{" "}
        {x("Bilimsel danışman|Scientific advisor")}
      </strong>
      {a ? (
        <p>
          {a.body} <Link to={a.path}>{a.label} →</Link>
        </p>
      ) : (
        <p>
          {x(
            "Sekiz başarıyı da kazandın. Rakip kurumların bilimsel etkisini geçmeyi dene.|All eight badges earned. Try to surpass your rivals’ scientific impact.",
          )}{" "}
          <Link to="/network">{x("Sıralama|Standings")}</Link>
        </p>
      )}
    </div>
  );
}

export function GoalNotice() {
  const { view: v } = useView(),
    { pick: x } = useI18n();
  const { badges, current } = goalRecord(v);
  const earned = badges.filter((g) => g.earned === v.t).map((g) => x(g.name));
  if (!v.renewed && current?.earned === v.t) earned.push(x("Dönem görevi|Period challenge"));
  if (!earned.length) return null;
  return (
    <p className="goal-notice" role="status">
      <Link to="/goals">
        <Award size={16} /> {x("Bu hafta tamamlandı|Completed this week")} ·{" "}
        {earned.join(" · ")} →
      </Link>
    </p>
  );
}

export function GoalSummary() {
  const { view: v } = useView(),
    { pick: x, day, t } = useI18n();
  const book = goalRecord(v),
    { current, recent } = book;
  return (
    <div className="goal-summary">
      <Link to="/goals">
        <Award size={16} />
        {t("nav.goals")} · {book.total}/{book.badges.length} →
      </Link>
      {recent && (
        <p>
          {x("Son başarı|Last badge")} · {x(recent.name)} ·{" "}
          {day(recent.earned!)}
        </p>
      )}
      {!v.renewed && current && (
        <p>
          {current.start}–{current.end} · {x(current.task)} ·{" "}
          {current.earned !== undefined
            ? x("Tamamlandı|Complete")
            : current.count + "/" + current.target}
        </p>
      )}
      {book.badges[0].earned !== undefined && <Advisor book={book} />}
    </div>
  );
}

export function Goals() {
  const { view: v } = useView(),
    { pick: x, t, day } = useI18n(),
    advice = useAdvice();
  const book = goalRecord(v),
    year = yearAt(v.t);
  // Chapters took the place of the period tasks; what an older career earned stays on record.
  const since = chaptersSince(v) ?? 0;
  const kept = v.renewed ? book.eras.filter((r) => r.earned !== undefined && r.earned < since) : [];
  return (
    <>
      <PageHeader
        label={x("Kariyer defteri|Career journal")}
        title={t("nav.goals")}
        purpose={x(
          v.renewed
            ? "Her bölümün büyük hedefini sen seçersin. Rozetleri istediğin sırada kazanabilirsin.|You choose the big goal of every chapter. Badges can be earned in any order."
            : "Hedefleri istediğin sırada tamamla. Kazandığın rozetler bu kariyere aittir. Görevler ek para veya itibar vermez.|Complete goals in any order. Badges belong to this career. Goals give no extra money or reputation.",
        )}
      />
      {v.renewed && <ChapterPanel />}
      <Advisor book={book} />
      {!v.renewed && book.current && (
        <Card
          title={
            x("Dönem görevi|Period challenge") +
            " · " +
            book.current.start +
            "–" +
            book.current.end
          }
        >
          <div className="challenge-title">
            <strong>{x(book.current.task)}</strong>
            <Chip tone={book.current.earned !== undefined ? "success" : "info"}>
              {Math.min(book.current.count, book.current.target)}/
              {book.current.target}
            </Chip>
          </div>
          <p>
            {book.current.earned !== undefined
              ? x("Tamamlandı|Completed") + " · " + day(book.current.earned)
              : v.over
                ? x("Kariyer sona erdi.|Career ended.")
                : x(
                    "Yalnız bu yıllardaki sonuçlar sayılır. Süreyi aşarsan kariyerin devam eder.|Only results in this period count. Missing the deadline does not end your career.",
                  )}
          </p>
          {book.current.earned === undefined && !v.over && (
            <>
              <p>
                {book.current.key === "rigor"
                  ? x(
                      "Cihazla ilk ölçümden sonra atölyede kalibrasyon yap ve tekrar ölç. Cihazsız analizde dört özgün ölçüm biriktir. Göndermeden önce hata grubu sayısını kontrol et.|After a reading, calibrate the device at the workshop and measure again. For desk work, collect four original readings. Check the error group count before submitting.",
                    )
                  : book.current.key === "train"
                    ? x(
                        "Bilim insanlarından birini seç ve eğitim ver. İkinci eğitim için başka birini seçebilir veya bekleyebilirsin.|Train a scientist. Choose another scientist for a second session or wait for training to reopen.",
                      )
                    : book.current.key === "talk"
                      ? x(
                          "Konferansın alanına uygun, ölçüm yapmış bir proje üyesini gönder. Toplantı gününe kadar çalışmayı yayımlama.|Send a team member with readings in the conference field. Keep the work unpublished until the meeting.",
                        )
                      : book.current.key === "paper"
                        ? x(
                            "Hakeme gönderdiğin hafta değil, makalenin yayımlandığı hafta sayılır. Son yıla girerken inceleme için zaman bırak.|The publication date counts. Allow time for peer review before the period ends.",
                          )
                        : book.current.key === book.next?.id
                          ? null
                          : advice(book.current.key).body}
              </p>
              <Link
                className="btn"
                to={
                  book.current.key === "verify" ||
                  (book.current.key === "paper" &&
                    v.lab.projects.some((p) => p.status !== "published"))
                    ? advice(book.current.key).path
                    : book.current.route
                }
              >
                {x("Göreve git|Open challenge")}
              </Link>
            </>
          )}
        </Card>
      )}
      <Card
        title={
          x("Başarılar|Achievements") +
          " · " +
          book.total +
          "/" +
          book.badges.length
        }
      >
        <div className="goals-grid">
          {book.badges.map((g, i) => {
            const earned = g.earned !== undefined;
            const tip = earned || v.over ? null : advice(g.id);
            return (
              <article className="chapter" key={g.id} data-goal={g.id}>
                <Chip tone={earned ? "success" : v.over ? "neutral" : "info"}>
                  {earned ? (
                    <>
                      <CheckCircle2 size={14} /> {day(g.earned!)}
                    </>
                  ) : v.over ? (
                    x("Tamamlanmadı|Not earned")
                  ) : (
                    x("Açık|Open")
                  )}
                </Chip>
                <h3>
                  {i + 1}. {x(g.name)}
                </h3>
                <p>{x(g.task)}</p>
                {tip ? (
                  <details>
                    <summary>
                      {x("Nasıl tamamlarım?|How do I do this?")}
                    </summary>
                    <p>{tip.body}</p>
                    <Link to={tip.path}>{tip.label} →</Link>
                  </details>
                ) : (
                  earned && (
                    <Link to={g.route}>
                      {x("Kayıtları incele|Inspect records")} →
                    </Link>
                  )
                )}
              </article>
            );
          })}
        </div>
      </Card>
      {v.renewed && <ChapterHistory />}
      {kept.length > 0 && (
        <details className="card">
          <summary>
            {x("Eski dönem görevleri|Earlier period tasks")} · {kept.length}
          </summary>
          {kept.map((r) => (
            <div className="era-row" key={r.start}>
              <b>
                {r.start}–{r.end}
              </b>
              <span>{x(r.task)}</span>
              <Chip tone="success">{day(r.earned!)}</Chip>
            </div>
          ))}
        </details>
      )}
      {!v.renewed && book.eras.length > 0 && (
        <Card
          title={
            x("Dönem takvimi|Challenge calendar") +
            " · " +
            book.eras.filter((r) => r.earned !== undefined).length +
            "/" +
            book.eras.length
          }
        >
          {book.eras.map((r) => (
            <div className="era-row" key={r.start}>
              <b>
                {r.start}–{r.end}
              </b>
              <span>{x(r.task)}</span>
              <Chip
                tone={
                  r.earned !== undefined
                    ? "success"
                    : r.current && !v.over
                      ? "info"
                      : "neutral"
                }
              >
                {r.earned !== undefined
                  ? day(r.earned)
                  : v.over && year < r.start
                    ? x("Ulaşılamadı|Not reached")
                    : year < r.start
                      ? x("Yaklaşan|Upcoming")
                      : (r.current && !v.over
                          ? x("Devam ediyor|Active")
                          : x("Sona erdi|Closed")) +
                        " · " +
                        r.count +
                        "/" +
                        r.target}
              </Chip>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
