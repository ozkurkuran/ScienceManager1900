import type { Lang } from "../../i18n";

/** Translated `pick("TR|EN")` phrases of the sections that open as papers are published. */
export const stagePhrases: Partial<Record<Lang, Record<string, string>>> = {
  de: {
    "New sections opened": "Neue Bereiche geöffnet",
    "Papers until new sections open: {n}": "Artikel bis zu neuen Bereichen: {n}",
    "Open everything now": "Jetzt alles öffnen",
  },
  fr: {
    "New sections opened": "Nouvelles sections ouvertes",
    "Papers until new sections open: {n}": "Articles avant de nouvelles sections : {n}",
    "Open everything now": "Tout ouvrir maintenant",
  },
  es: {
    "New sections opened": "Nuevas secciones abiertas",
    "Papers until new sections open: {n}": "Artículos para abrir nuevas secciones: {n}",
    "Open everything now": "Abrir todo ahora",
  },
  nl: {
    "New sections opened": "Nieuwe onderdelen geopend",
    "Papers until new sections open: {n}": "Artikelen tot nieuwe onderdelen: {n}",
    "Open everything now": "Alles nu openen",
  },
  it: {
    "New sections opened": "Nuove sezioni aperte",
    "Papers until new sections open: {n}": "Articoli per aprire nuove sezioni: {n}",
    "Open everything now": "Apri tutto ora",
  },
};
