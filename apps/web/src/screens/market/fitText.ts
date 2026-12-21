import { names as fieldNames } from "../../../../../packages/content";
import type { FitReason, Kind } from "../../game/fitReason";
import { useI18n } from "../../i18n";

/** One-line reason under each topic in "Açık araştırmalarla uyum". */
export function useFitText() {
  const { pick } = useI18n();
  const field = (code: string) => (fieldNames[code] ? pick(fieldNames[code]) : code);
  const reading = (kind: Kind) =>
    [
      pick("optik ölçüm|optical readings"),
      pick("elektrik ölçümü|electrical readings"),
      pick("alan ölçümü|field readings"),
    ][kind];
  const need = (kind: Kind, topicField: string) =>
    kind === 2
      ? pick("{field} alan cihazı|a {field} field instrument").replace("{field}", field(topicField))
      : reading(kind);
  const have = (kinds: Kind[]) => [...new Set(kinds)].map(reading).join(", ");
  return (r: FitReason, topicField: string): string => {
    switch (r.code) {
      case "performance":return pick("Hassasiyet veya kapasite yetersiz.|Insufficient precision or capacity.");
      case "prep":return pick("Hazırlık için ayrıca boş hesap masası veya sinyal tezgâhı gerekli.|Preparation also requires an idle calculation desk or signal bench.");
      case "generation": return pick("En düşük cihaz nesli|Minimum equipment generation")+" "+r.year;
      case "direct":
        return pick("Konu {need} ister; cihaz bunu doğrudan yapar.|The topic needs {need}; the device takes them directly.")
          .replace("{need}", need(r.need, topicField));
      case "comparative":
        return pick("Yalnız karşılaştırmalı yöntemle: cihaz {have} yapar, konu {need} ister.|Comparative method only: the device takes {have}, the topic needs {need}.")
          .replace("{have}", have(r.have))
          .replace("{need}", need(r.need, topicField));
      case "kind":
        return pick("Bu cihaz {have} yapar; konu {need} ister.|This device takes {have}; the topic needs {need}.")
          .replace("{have}", have(r.have))
          .replace("{need}", need(r.need, topicField));
      case "field":
        return pick("Bu cihaz {own} dalına ait; konu {field} dalından.|This device belongs to {own}; the topic is in {field}.")
          .replace("{own}", field(r.own))
          .replace("{field}", field(r.field));
      case "method":
        return pick("Yöntem uymaz: cihaz yalnız doğrudan ölçer.|Method does not fit: the device only takes direct readings.");
      case "sameKind":
        return pick("Yöntem uymaz: karşılaştırmalı yöntem başka türde bir cihaz ister.|Method does not fit: the comparative method needs a device of another kind.");
      case "focus":
        return pick("Bu cihazın kapsamı bu konuyu içermez.|This instrument's scope leaves this topic out.");
    }
  };
}
