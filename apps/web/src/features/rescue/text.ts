import type { PhraseTable } from "../types";
import { rescueDe } from "./text.de";
import { rescueEs } from "./text.es";
import { rescueFr } from "./text.fr";
import { rescueIt } from "./text.it";
import { rescueNl } from "./text.nl";

/** Names of this feature's news and ledger kinds, as "Türkçe|English". */
export const rescueLabels: Record<string, string> = {
  rescueOpen: "Kasa boşaldı · Alacaklılar toplantı istiyor|Cash has run out · Creditors call a meeting",
  rescueSigned: "Kurtarma anlaşması imzalandı|Rescue agreement signed",
  rescueImposed: "Küçülme planını alacaklılar uyguladı|Creditors carried out the downsizing plan",
  rescueGoal: "Bankanın şartı tuttu, taksitler azaldı|Bank condition met, fewer instalments",
  rescueMiss: "Bankanın şartı tutmadı, taksitler arttı|Bank condition missed, more instalments",
  rescueDone: "Ayakta kaldın · Kurtarma dönemi bitti|You made it · The rescue is over",
  rescueWarn: "Uyarı · Kasa altı ay içinde boşalabilir|Warning · Cash may run out within six months",
  rescueBridge: "Alacaklıların ara ödemesi|Creditors’ bridge payment",
  rescueLoan: "Banka borcu|Bank loan",
  rescuePartner: "Ortağın yatırımı|Partner’s investment",
  rescueSettle: "Küçülme desteği|Downsizing settlement",
  rescueSeverance: "Tazminat|Severance pay",
  rescueInstalment: "Borç taksiti|Loan instalment",
  rescueShare: "Ortağın payı|Partner’s share",
  rescueRelief: "Kira ve malzeme indirimi|Rent and supply discount",
};

/** German, French, Spanish, Dutch and Italian texts, keyed by the English half. */
export const rescuePhrases: PhraseTable = {
  de: rescueDe,
  fr: rescueFr,
  es: rescueEs,
  nl: rescueNl,
  it: rescueIt,
};
