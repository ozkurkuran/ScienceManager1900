import type { Lang } from "../../i18n";

/**
 * Translated `pick("TR|EN")` phrases for the Grafik gap fixes: catalogue
 * columns in "Karşılaştır" and the per-device fit reason in "Özet".
 * Keyed by the English side of the `TR|EN` string.
 */
export const grafikGapsPhrases: Partial<Record<Lang, Record<string, string>>> = {
  de: {
    "+ Add from catalogue": "+ Aus dem Katalog hinzufügen",
    "Choose a device": "Gerät wählen",
    "Two catalogue columns at most": "Höchstens zwei Katalogspalten",
    "catalogue": "Katalog",
    "optical readings": "optische Messungen",
    "electrical readings": "elektrische Messungen",
    "field readings": "Feldmessungen",
    "a {field} field instrument": "ein Feldinstrument für {field}",
    "The topic needs {need}; the device takes them directly.": "Das Thema verlangt {need}; das Gerät misst sie direkt.",
    "Comparative method only: the device takes {have}, the topic needs {need}.":
      "Nur mit vergleichender Methode: Das Gerät macht {have}, das Thema verlangt {need}.",
    "This device takes {have}; the topic needs {need}.": "Dieses Gerät macht {have}; das Thema verlangt {need}.",
    "This device belongs to {own}; the topic is in {field}.": "Dieses Gerät gehört zu {own}; das Thema liegt in {field}.",
    "Method does not fit: the device only takes direct readings.":
      "Methode passt nicht: Das Gerät misst nur direkt.",
    "Method does not fit: the comparative method needs a device of another kind.":
      "Methode passt nicht: Die vergleichende Methode braucht ein Gerät anderer Art.",
    "This instrument's scope leaves this topic out.": "Der Einsatzbereich dieses Instruments umfasst dieses Thema nicht.",
  },
  fr: {
    "+ Add from catalogue": "+ Ajouter depuis le catalogue",
    "Choose a device": "Choisir un appareil",
    "Two catalogue columns at most": "Deux colonnes du catalogue au plus",
    "catalogue": "catalogue",
    "optical readings": "des mesures optiques",
    "electrical readings": "des mesures électriques",
    "field readings": "des mesures de terrain",
    "a {field} field instrument": "un instrument de terrain en {field}",
    "The topic needs {need}; the device takes them directly.": "Le sujet demande {need} ; l'appareil les fait directement.",
    "Comparative method only: the device takes {have}, the topic needs {need}.":
      "Méthode comparative seulement : l'appareil fait {have}, le sujet demande {need}.",
    "This device takes {have}; the topic needs {need}.": "Cet appareil fait {have} ; le sujet demande {need}.",
    "This device belongs to {own}; the topic is in {field}.": "Cet appareil relève de {own} ; le sujet relève de {field}.",
    "Method does not fit: the device only takes direct readings.":
      "Méthode inadaptée : l'appareil ne mesure qu'en direct.",
    "Method does not fit: the comparative method needs a device of another kind.":
      "Méthode inadaptée : la méthode comparative demande un appareil d'un autre type.",
    "This instrument's scope leaves this topic out.": "Le domaine de cet instrument ne couvre pas ce sujet.",
  },
  es: {
    "+ Add from catalogue": "+ Añadir del catálogo",
    "Choose a device": "Elegir un equipo",
    "Two catalogue columns at most": "Dos columnas del catálogo como máximo",
    "catalogue": "catálogo",
    "optical readings": "medidas ópticas",
    "electrical readings": "medidas eléctricas",
    "field readings": "medidas de campo",
    "a {field} field instrument": "un instrumento de campo de {field}",
    "The topic needs {need}; the device takes them directly.": "El tema pide {need}; el equipo las toma directamente.",
    "Comparative method only: the device takes {have}, the topic needs {need}.":
      "Solo con método comparativo: el equipo toma {have}, el tema pide {need}.",
    "This device takes {have}; the topic needs {need}.": "Este equipo toma {have}; el tema pide {need}.",
    "This device belongs to {own}; the topic is in {field}.": "Este equipo es de {own}; el tema es de {field}.",
    "Method does not fit: the device only takes direct readings.":
      "El método no encaja: el equipo solo mide de forma directa.",
    "Method does not fit: the comparative method needs a device of another kind.":
      "El método no encaja: el método comparativo pide un equipo de otro tipo.",
    "This instrument's scope leaves this topic out.": "El alcance de este instrumento no cubre este tema.",
  },
  nl: {
    "+ Add from catalogue": "+ Uit de catalogus toevoegen",
    "Choose a device": "Kies een apparaat",
    "Two catalogue columns at most": "Hoogstens twee kolommen uit de catalogus",
    "catalogue": "catalogus",
    "optical readings": "optische metingen",
    "electrical readings": "elektrische metingen",
    "field readings": "veldmetingen",
    "a {field} field instrument": "een veldinstrument voor {field}",
    "The topic needs {need}; the device takes them directly.": "Het onderwerp vraagt {need}; het apparaat meet die direct.",
    "Comparative method only: the device takes {have}, the topic needs {need}.":
      "Alleen met de vergelijkende methode: het apparaat doet {have}, het onderwerp vraagt {need}.",
    "This device takes {have}; the topic needs {need}.": "Dit apparaat doet {have}; het onderwerp vraagt {need}.",
    "This device belongs to {own}; the topic is in {field}.": "Dit apparaat hoort bij {own}; het onderwerp valt onder {field}.",
    "Method does not fit: the device only takes direct readings.":
      "Methode past niet: het apparaat meet alleen direct.",
    "Method does not fit: the comparative method needs a device of another kind.":
      "Methode past niet: de vergelijkende methode vraagt een apparaat van een andere soort.",
    "This instrument's scope leaves this topic out.": "Het bereik van dit instrument omvat dit onderwerp niet.",
  },
  it: {
    "+ Add from catalogue": "+ Aggiungi dal catalogo",
    "Choose a device": "Scegli uno strumento",
    "Two catalogue columns at most": "Al massimo due colonne dal catalogo",
    "catalogue": "catalogo",
    "optical readings": "misure ottiche",
    "electrical readings": "misure elettriche",
    "field readings": "misure di campo",
    "a {field} field instrument": "uno strumento di campo di {field}",
    "The topic needs {need}; the device takes them directly.": "Il tema richiede {need}; lo strumento le esegue direttamente.",
    "Comparative method only: the device takes {have}, the topic needs {need}.":
      "Solo con il metodo comparativo: lo strumento esegue {have}, il tema richiede {need}.",
    "This device takes {have}; the topic needs {need}.": "Questo strumento esegue {have}; il tema richiede {need}.",
    "This device belongs to {own}; the topic is in {field}.": "Questo strumento appartiene a {own}; il tema rientra in {field}.",
    "Method does not fit: the device only takes direct readings.":
      "Metodo non adatto: lo strumento misura solo in modo diretto.",
    "Method does not fit: the comparative method needs a device of another kind.":
      "Metodo non adatto: il metodo comparativo richiede uno strumento di altro tipo.",
    "This instrument's scope leaves this topic out.": "L'ambito di questo strumento non comprende questo tema.",
  },
};
