import type { Lang } from "../../i18n";

/**
 * Translated `pick("TR|EN")` phrases for second-hand device offers in both
 * market modes. Keyed by the English side of the `TR|EN` string.
 */
export const usedDevicesPhrases: Partial<Record<Lang, Record<string, string>>> = {
  de: {
    "Second-hand": "Gebraucht",
    "Second-hand · condition {n}/100": "Gebraucht · Zustand {n}/100",
    "installed now, no warranty": "sofort aufgestellt, keine Garantie",
    "new price": "Neupreis",
    "Second-hand offers": "Gebrauchtangebote",
    "Each season a dealer offers a few used devices. They arrive worn and carry no warranty.":
      "Jede Saison bietet ein Händler einige gebrauchte Geräte an. Sie sind abgenutzt und ohne Garantie.",
  },
  fr: {
    "Second-hand": "Occasion",
    "Second-hand · condition {n}/100": "Occasion · état {n}/100",
    "installed now, no warranty": "installé tout de suite, sans garantie",
    "new price": "prix neuf",
    "Second-hand offers": "Offres d'occasion",
    "Each season a dealer offers a few used devices. They arrive worn and carry no warranty.":
      "Chaque saison, un revendeur propose quelques appareils d'occasion. Ils arrivent usés et sans garantie.",
  },
  es: {
    "Second-hand": "Segunda mano",
    "Second-hand · condition {n}/100": "Segunda mano · estado {n}/100",
    "installed now, no warranty": "se instala ya, sin garantía",
    "new price": "precio nuevo",
    "Second-hand offers": "Ofertas de segunda mano",
    "Each season a dealer offers a few used devices. They arrive worn and carry no warranty.":
      "Cada temporada un vendedor ofrece algunos equipos usados. Llegan desgastados y sin garantía.",
  },
  nl: {
    "Second-hand": "Tweedehands",
    "Second-hand · condition {n}/100": "Tweedehands · staat {n}/100",
    "installed now, no warranty": "direct geplaatst, geen garantie",
    "new price": "nieuwprijs",
    "Second-hand offers": "Tweedehands aanbod",
    "Each season a dealer offers a few used devices. They arrive worn and carry no warranty.":
      "Elk seizoen biedt een handelaar enkele gebruikte apparaten aan. Ze zijn versleten en zonder garantie.",
  },
  it: {
    "Second-hand": "Usato",
    "Second-hand · condition {n}/100": "Usato · stato {n}/100",
    "installed now, no warranty": "installato subito, senza garanzia",
    "new price": "prezzo nuovo",
    "Second-hand offers": "Offerte di usato",
    "Each season a dealer offers a few used devices. They arrive worn and carry no warranty.":
      "Ogni stagione un rivenditore offre alcuni strumenti usati. Arrivano usurati e senza garanzia.",
  },
};
