import { deviceAreas } from "../../../../../packages/engine/edition";
import { createContext, useContext, useState } from "react";
import { b, disciplines } from "../../../../../packages/content";
import { equipment } from "../../../../../packages/content/equipment";
import {
  active,
  burn,
  deviceCost,
  deviceField,
  grid,
  idleSurcharge,
  quote,
  serviceFee,
  vendorNames,
  yearAt,
} from "../../../../../packages/engine";
import { useRisk } from "../../components/Interface";
import { type ClientCommand, useView } from "../../game/client";
import { matches } from "../../game/comparison";
import { runway } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { useMarketCatalogue } from "../Equipment";

export const QUICK = {
  projects: "Açık araştırmama uyan|Fits my active research",
  cash: "Kasama uyan|Within budget",
  new: "Bende olmayan|Not owned",
} as const;
export type Quick = keyof typeof QUICK;

export const TABS = {
  summary: "Özet|Overview",
  suppliers: "Tedarikçiler|Suppliers",
  compare: "Karşılaştır|Compare",
  technical: "Teknik|Specifications",
} as const;
export type Tab = keyof typeof TABS;

export type Page = "catalogue" | "details" | "offers" | "owned";

/** One way to get the selected device: stock, a supplier order or a prototype. */
export type Offer = {
  key: string;
  kind: "stock" | "used" | "vendor" | "prototype";
  name: string;
  price: number;
  /** Short line under the name: delivery, warranty, risk. */
  description?: string;
  action?: ClientCommand;
  /** Week the order arrives; orders do not add idle cost before delivery. */
  delivery?: number;
  weeks?: number;
};

const PROTOTYPE_KEY = "prototype";
type UsedOffer = { k: number; model: number; condition: number; price: number; newPrice: number };

/** A dealer's second-hand device as a purchase source, shared by both market modes. */
export function usedSource(
  o: UsedOffer,
  acts: ClientCommand[],
  pick: (s: string) => string,
  money: (n: number) => string,
): Offer {
  return {
    key: "used-" + o.k,
    kind: "used",
    name: pick("İkinci el · durum {n}/100|Second-hand · condition {n}/100").replace(
      "{n}",
      String(o.condition),
    ),
    price: o.price,
    action: acts.find((a) => a.type === "buyUsed" && a.i === o.k),
    description:
      pick("hemen kurulur, garanti yok|installed now, no warranty") +
      " · " +
      pick("yeni fiyatı|new price") +
      " " +
      money(o.newPrice),
  };
}

const STOCK_KEY = "stock";

export function useMarketState() {
  const g = useView();
  const { view: v, acts } = g;
  const { t, pick, money, day } = useI18n();
  const risk = useRisk();
  const [quick, setQuick] = useState<Quick[]>([]);
  const [selection, select] = useState<number>();
  const [tab, setTab] = useState<Tab>("summary");
  const [page, setPage] = useState<Page>("catalogue");
  const [source, setSource] = useState(STOCK_KEY);
  const [confirmation, confirm] = useState<{ model: number; key: string }>();
  const lab = v.lab;
  const time = v.t;
  const year = yearAt(time);
  const price = (model: number) => deviceCost(model, lab, year);
  const owned = (model: number) =>
    lab.devices.filter((z) => z.model === model).length;
  const inUse = lab.projects.flatMap((p, index) =>
    active(p) ? [{ p, index }] : [],
  );
  const compatible = (model: number) =>
    inUse.filter(({ p }) => matches(v, model, p.q, p.m));
  const weekly = burn(lab);
  const idle = idleSurcharge(lab, "device");
  const cashWeeks = runway(lab.cash, weekly);
  const free = Math.max(
    0,
    grid(lab) ** 2 - lab.devices.length - Number(Boolean(lab.council?.orders)),
  );
  const disabled = g.isBusy || v.over || g.isReady;
  const catalogue = useMarketCatalogue(
    (model) =>
      (!quick.includes("projects") || compatible(model).length > 0) &&
      (!quick.includes("cash") || price(model) <= lab.cash) &&
      (!quick.includes("new") || owned(model) === 0),
  );
  const model =
    selection !== undefined && catalogue.result.includes(selection)
      ? selection
      : catalogue.result[0];
  const outside =
    model !== undefined &&
    deviceField(model) !== "" &&
    Boolean(v.departments) &&
    !v.departments!.some((d) =>
      deviceAreas(model).includes(
        disciplines[d],
      ),
    );
  const pending = lab.council?.orders;

  const vendors: Offer[] =
    model === undefined || outside || pending || v.edition !== 2
      ? []
      : vendorNames.map((name, d) => {
          const terms = quote(lab, time, model, d);
          return {
            key: "vendor-" + d,
            kind: "vendor",
            name: terms.supplier ?? pick(name),
            price: terms.price,
            action: acts.find(
              (a) => a.type === "orderDevice" && a.i === model && a.d === d,
            ),
            delivery: time + terms.weeks,
            weeks: terms.weeks,
            description: [
              pick("teslim|delivery") + " " + day(time + terms.weeks),
              terms.warranty + " " + pick("hafta garanti|weeks of warranty"),
              terms.service + " " + pick("ücretsiz bakım|free services"),
              ...(terms.restricted
                ? [
                    pick(
                      "İhracat kısıtlaması teslimatı sekiz hafta geciktiriyor.|Export restrictions add eight weeks to delivery.",
                    ),
                  ]
                : []),
            ].join(" · "),
          };
        });
  const stock: Offer | undefined =
    model === undefined
      ? undefined
      : {
          key: STOCK_KEY,
          kind: "stock",
          name: pick("Stoktan|From stock"),
          price: price(model),
          action: acts.find((a) => a.type === "buy" && a.i === model),
          description: pick("hemen teslim|delivered now"),
        };
  const prototype: Offer | undefined =
    model === undefined
      ? undefined
      : {
          key: PROTOTYPE_KEY,
          kind: "prototype",
          name: pick("Atölyede prototip|Workshop prototype"),
          price: Math.floor(price(model) * b.prototypeCost),
          action: acts.find((a) => a.type === "prototype" && a.i === model),
          description:
            pick("Arızalı teslim riski|Delivery fault risk") +
            " " +
            risk(b.prototypeRisk, 0) +
            " · " +
            pick("onarım|repair") +
            " " +
            money(serviceFee({ broken: true }, time)),
        };
  const used: Offer[] =
    model === undefined || outside
      ? []
      : v.usedOffers
          .filter((o) => o.model === model)
          .map((o) => usedSource(o, acts, pick, money));
  /** Models a dealer offers second-hand this season. */
  const usedModels = new Set(v.usedOffers.map((o) => o.model));
  /** Ready-made sources the "Satın al" box can use (stock, second-hand, supplier orders). */
  const purchases = stock ? [stock, ...used, ...vendors] : [];
  const offers = [...purchases, ...(prototype ? [prototype] : [])];
  const chosen = purchases.find((o) => o.key === source) ?? stock;
  const buying =
    confirmation?.model === model
      ? offers.find((o) => o.key === confirmation?.key)
      : undefined;
  /** Weekly burn once the offer is in the lab: an idle device adds its cost. */
  const weeklyAfter = (offer: Offer) =>
    weekly + (offer.delivery === undefined ? idle : 0);
  const after = (offer: Offer) =>
    runway(lab.cash - offer.price, weeklyAfter(offer));
  const fits = model === undefined ? [] : compatible(model);
  const started = new Set(lab.projects.map((p) => p.q));
  /** Fits an active project or an unstarted proposal (either method). */
  const useful =
    model !== undefined &&
    (fits.length > 0 ||
      v.available.some(
        (q) =>
          !started.has(q) &&
          (matches(v, model, q, 0) || matches(v, model, q, 1)),
      ));

  return {
    g,
    v,
    acts,
    lab,
    year,
    quick,
    setQuick,
    model,
    select,
    tab,
    setTab,
    page,
    setPage,
    source,
    setSource,
    confirmation,
    confirm,
    buying,
    price,
    owned,
    inUse,
    compatible,
    fits,
    useful,
    weekly,
    idle,
    cashWeeks,
    free,
    disabled,
    catalogue,
    outside,
    pending,
    vendors,
    used,
    usedModels,
    stock,
    prototype,
    purchases,
    offers,
    chosen,
    weeklyAfter,
    after,
    t,
  };
}

export type MarketState = ReturnType<typeof useMarketState>;
export const MarketContext = createContext<MarketState | null>(null);
export function useMarket() {
  const state = useContext(MarketContext);
  if (!state) throw new Error("useMarket outside GrafikMarket");
  return state;
}
