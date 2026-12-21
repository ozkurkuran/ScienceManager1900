import { useLayoutEffect, useRef } from "react";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { Catalog } from "./Catalog";
import { Detail } from "./Detail";
import { usePlainText } from "./display";
import { MarketContext, useMarketState, type Page } from "./model";
import { ConfirmDialog, PurchasePage } from "./Purchase";
import { OwnedPage, Shelf } from "./Shelf";
import "./GrafikMarket.css";
import "./GrafikMarket.detail.css";
import "./GrafikMarket.dialog.css";
import "./GrafikMarket.mobile.css";

/**
 * Grafik device market (CZ_A–C desktop, CZ_M1–M4 phone). The section tabs
 * (instruments, workshop, inventory, building) live in the shell's sub-tab row.
 */
export function GrafikMarket() {
  const state = useMarketState();
  const { pick, money, t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  usePlainText(root);
  const { page, setPage, model, lab } = state;
  const view: Page = model === undefined && page !== "owned" ? "catalogue" : page;
  const go = (next: Page) => {
    moved.current = true;
    setPage(next);
  };
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const heading = title.current;
    // On desktop every column stays visible; only phone pages move focus.
    if (!heading || !root.current?.querySelector(".gm-segments")?.getClientRects().length)
      return;
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [page]);
  const open = (i: number) => {
    state.select(i);
    state.setTab("summary");
    state.setSource("stock");
    go("details");
  };
  const segment = (key: Page, label: string) => (
    <button
      role="tab"
      aria-selected={view === key}
      onClick={() => go(key)}
    >
      {label}
    </button>
  );
  return (
    <MarketContext.Provider value={state}>
      <div className="gm-page" data-view={view} ref={root}>
        <div className="gm-mtop">
          <div>
            <h1>{t("nav.market")}</h1>
            <span className="mono">
              {pick("Kasa|Cash")} {money(lab.cash)} · ≈{state.cashWeeks ?? "∞"}{" "}
              {pick("hf|wk")}
            </span>
          </div>
          <div className="gm-segments" role="tablist" aria-label={t("nav.market")}>
            {segment("catalogue", pick("Katalog|Catalogue"))}
            {segment("owned", pick("Cihazlarım|My devices") + " · " + lab.devices.length)}
            <Link to="/devices/workshop">{pick("Atölye|Workshop")}</Link>
          </div>
        </div>
        <div className="gm-stage">
          <Shelf />
          <Catalog heading={view === "catalogue" ? title : undefined} open={open} />
          <Detail
            heading={view === "details" ? title : undefined}
            back={() => go("catalogue")}
            options={() => go("offers")}
          />
          {view === "offers" && (
            <PurchasePage heading={title} back={() => go("details")} />
          )}
          {view === "owned" && <OwnedPage />}
        </div>
        {model !== undefined && state.buying && (
          <ConfirmDialog key={model + "-" + state.buying.key} />
        )}
      </div>
    </MarketContext.Provider>
  );
}
