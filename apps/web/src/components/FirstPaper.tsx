import { useLayoutEffect, useRef, useState } from "react";
import { burn } from "../../../../packages/engine";
import { b } from "../../../../packages/content";
import { SAFE_RUNWAY } from "../game/advice";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { navigate } from "../router";
import { ownPapers } from "../game/selectors";
import { useStages } from "../game/stages";
import { useResearchAdvice } from "./ResearchAdvice";
import "./FirstPaper.css";

export function FirstPaper({ route }: { route: string }) {
  const { view, isBusy, acts } = useView();
  const { pick: x, num, money } = useI18n();
  const { openAll } = useStages();
  const advice = useResearchAdvice();
  const ref = useRef<HTMLElement>(null);
  const [instruction, setInstruction] = useState("");
  const done = ownPapers(view).length > 0;
  const p =
    view.lab.projects.find((item) => route === "/research/" + item.q) ??
    view.lab.projects.find((item) => item.status !== "published");
  const result = p?.data.at(-1);
  const own = p?.data.filter(r => r.g !== "common").at(-1);
  const reading = (r: NonNullable<typeof result>) =>
    num(r.y, 2) + " ± " + num(r.s, 2);
  const status = p && result
    ? (result.g === "common" && own
        ? x("Ekibin|Your team") + " " + reading(own) + " · " +
          x("Ortak ölçüm|Shared reading") + " " + reading(result)
        : reading(result)) + " · " + advice.journal(p, 0).result
    : "";
  const detail = p && "/research/" + p.q;
  const compare =
    p &&
    view.lab.cash - b.shared >= burn(view.lab) * SAFE_RUNWAY &&
    p.data.length === 1 &&
    result?.g !== "common" &&
    acts.some((c) => c.q === p.q && c.type === "shared") &&
    !view.lab.devices[p.d]?.broken;
  useLayoutEffect(() => {
    const tip = ref.current!;
    let target: HTMLElement | undefined;
    const locked = new Set<HTMLElement>();
    const find = (selector: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
        (el) =>
          el.getClientRects().length && el.getBoundingClientRect().right > 0,
      );
    function currentInstruction() {
      const action = find("[data-lesson-action]");
      if (done)
        return [
          undefined,
          x(
            "İlk makalen yayımlandı! Artık kurumunu kendin yönetebilirsin.|Your first paper is published! You can now run your institute.",
          ),
        ] as const;
      if (route === "/" || route === "/more") {
        const research =
          find('nav a[href="#/research"]') ?? find('a[href="#/research"]');
        return research
          ? ([
              research,
              x(
                "Menüden Araştırma merkezini aç. Projelerini burada yöneteceksin.|Open Research in the menu to manage your projects.",
              ),
            ] as const)
          : ([
              find('a[href="#/more"]'),
              x(
                "Araştırma merkezini bulmak için menüyü aç.|Open the menu to find Research.",
              ),
            ] as const);
      }
      if (route === "/research")
        return p
          ? ([
              find('a[href="#' + detail + '"]'),
              x("Devam eden projeni aç.|Open your ongoing project."),
            ] as const)
          : ([
              find(".lesson-topic"),
              x(
                "Ekibine uygun önerilen araştırma konusunu seç.|Select the suggested topic suited to your team.",
              ),
            ] as const);
      if (p && route.startsWith("/research/new")) return [
        find('a[href="#' + detail + '"]'),
        x("Projeni açarak devam et.|Open your project to continue."),
      ] as const;
      if (route.startsWith("/research/new"))
        return [
          find(".wizard-nav .btn-primary") ?? find("[data-lesson-start]"),
          x(
            "Soruyu, yöntemi ve ekip maliyetini incele. İşaretli düğmeyle devam et.|Check the question, method and staffing cost. Continue with the highlighted button.",
          ),
        ] as const;
      if (action?.dataset.lessonAction === "submit") {
        const tab = find('#project-tab-publish[aria-selected="false"]');
        return tab
          ? ([
              tab,
              x(
                "Verin hazır. Dergileri karşılaştırmak için Yayımla sekmesini aç.|Data ready. Open Publish to compare journals.",
              ),
            ] as const)
          : ([
              find('[data-journal="0"]'),
              x(
                "En düşük veri hedefi olan ilk dergiye gönder. İncelemede ölçümler durur.|Submit to the first journal with the lowest data target. Collection pauses during review.",
              ),
            ] as const);
      }
      if (compare && action?.dataset.lessonAction === "reading") {
        const tab = find('#project-tab-strengthen[aria-selected="false"]');
        return tab
          ? ([
              tab,
              x(
                "İlk sonucun tek kaynaktan geldi. Güçlendir sekmesini aç.|Your first result comes from one source. Open Strengthen.",
              ),
            ] as const)
          : ([
              find('[data-research-action="shared"]') ?? action,
              x(
                `Başka bir ekipten ${money(b.shared)} karşılığında ortak ölçüm iste. İki sonucu karşılaştıracağız.|Request a shared reading for ${money(b.shared)} to compare results across teams.`,
              ),
            ] as const);
      }
      return [
        action,
        action?.dataset.lessonAction === "review"
          ? x(
              "Hakem kararına ilerle. Düzeltme istenirse dosyanı tekrar ele alacağız.|Advance to the review decision. We’ll revisit the paper if changes are requested.",
            )
          : action?.dataset.lessonAction === "reading"
            ? x(
                "Sıradaki sonucu al. Ekip çalışırken her hafta giderler ödenir.|Collect the next result. Expenses are paid each week as the team works.",
              )
            : x(
                "Danışmanın önerisini incele ve işaretli işlemi uygula.|Review the advisor’s recommendation and use the highlighted control.",
              ),
      ] as const;
    }
    function position() {
      const box = target?.getBoundingClientRect();
      tip.classList.toggle(
        "lesson-above",
        !!box && box.top + box.height / 2 > innerHeight / 2,
      );
    }
    function refresh() {
      const [next, text] = currentInstruction();
      setInstruction(
        next || done || isBusy
          ? text
          : x(
              "Bu adım şu anda kullanılamıyor. Serbest oyuna geçerek devam edebilirsin.|This step is unavailable. Switch to free play to continue.",
            ),
      );
      for (const el of document.querySelectorAll<HTMLElement>(
        "button,a,input,select,textarea,summary,[tabindex],[contenteditable]",
      )) {
        if (
          tip.contains(el) ||
          el.contains(next ?? null) ||
          next?.contains(el)
        ) {
          if (locked.delete(el)) el.inert = false;
        } else if (!el.inert) {
          el.inert = true;
          locked.add(el);
        }
      }
      if (target !== next) {
        target?.classList.remove("lesson-focus");
        target = next;
        target?.classList.add("lesson-focus");
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        });
      }
      position();
    }
    function guard(event: Event) {
      const node = event.target as Node;
      if (tip.contains(node) || (target?.contains(node) && !isBusy)) return;
      if (event instanceof KeyboardEvent && event.key === "Tab") return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-selected", "data-lesson-action"],
    });
    window.addEventListener("resize", refresh);
    window.addEventListener("scroll", position, true);
    const events = ["click", "auxclick", "pointerdown", "keydown"];
    events.forEach((name) => document.addEventListener(name, guard, true));
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", refresh);
      window.removeEventListener("scroll", position, true);
      events.forEach((name) => document.removeEventListener(name, guard, true));
      target?.classList.remove("lesson-focus");
      locked.forEach((el) => {
        el.inert = false;
      });
    };
  }, [route, view, isBusy, done, compare, detail, p, x, money]);
  return (
    <aside className="first-paper" ref={ref} aria-live="polite">
      <strong>{x("İlk makalem|My first paper")}</strong>
      <button className="link" onClick={() => {
        if (!done) openAll();
        navigate("/");
      }}>
        {done
          ? x("Öğreticiyi bitir|Finish tutorial")
          : x("Serbest oyuna geç|Switch to free play")}
      </button>
      <p>{instruction}</p>
      {status && !done && route === detail && p?.status === "active" && (
        <small>{status}</small>
      )}
    </aside>
  );
}
