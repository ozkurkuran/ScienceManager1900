import type { Lang } from "../i18n";

/** Longest name the wizard inputs accept. */
export const NAME_MAX = 40;

/**
 * Name parts for the new-career suggestions. A founder is a given name plus a
 * surname; a laboratory fills a place phrase into an institution template
 * ("{p}" marks the place). The first entries of each list form the names the
 * wizard suggested before the lists were combined, so a roll of 0 still gives
 * the same suggestion.
 */
type NameParts = {
  given: string[];
  surnames: string[];
  places: string[];
  kinds: string[];
};

const names = {
  tr: {
    given: [
      "Leyla", "Nuri", "Münevver", "Cemal", "Safiye", "Halil", "Nesrin", "Rıza",
      "Feride", "Tevfik", "Nazlı", "Kâzım", "Saadet", "Ziya", "Melek", "Necati",
      "Hayriye", "Sabri", "Belkıs", "Ekrem", "Şükran", "Fahri", "Nermin", "Vedat",
      "Mihrünnisa", "Selim", "Bedia", "Haydar",
    ],
    surnames: [
      "Sönmez", "Erdem", "Aydın", "Günay", "Kaya", "Özer", "Tekin", "Ulusoy",
      "Karaca", "Demirel", "Akın", "Sezer", "Bilgin", "Uysal", "Tunalı", "Yazıcı",
      "Esen", "Doğan", "Ilgaz", "Kılıç", "Oran", "Saygın", "Taşkın", "Var",
      "Çelebi", "Akyol", "Berk", "Ertuğrul",
    ],
    places: [
      "Gümüşdere", "Sedir", "Meriç", "Kuzey Yıldızı", "Ihlamur", "Marmara",
      "Çamlıca", "Kızılırmak", "Akdeniz", "Erciyes", "Uludağ", "Fener",
      "Palandöken", "Yeşilırmak", "Defne", "Kaplıca", "Söğütlü", "Toros",
      "Bozcaada", "Mavi Göl", "Altınkum", "Çınaraltı", "Gökova", "Kazdağı",
    ],
    kinds: [
      "{p} Laboratuvarı", "{p} Bilim Enstitüsü", "{p} Araştırma Merkezi",
      "{p} Deney İstasyonu", "{p} Fizik ve Kimya Evi", "{p} Tabiat Bilimleri Enstitüsü",
    ],
  },
  en: {
    given: [
      "Edith", "Arthur", "Clara", "Thomas", "Florence", "Walter", "Agnes", "Herbert",
      "Mabel", "Cecil", "Harriet", "Frederick", "Beatrice", "Albert", "Winifred",
      "Ernest", "Lilian", "Percy", "Ada", "Leonard", "Maud", "Rupert", "Isobel",
      "Horace", "Dorothy", "Gilbert",
    ],
    surnames: [
      "Palmer", "Hale", "Whitfield", "Wren", "Bennett", "Reedley", "Ashby",
      "Cartwright", "Fairley", "Holloway", "Lockwood", "Marsh", "Pemberton",
      "Quill", "Rowntree", "Sheldon", "Thorne", "Vance", "Wakefield", "Blythe",
      "Crane", "Dunmore", "Everly", "Garnett", "Hensley", "Kingsley",
    ],
    places: [
      "Alderbrook", "Northwick", "Meridian", "Silverfen", "Westmere", "Hawthorn",
      "Ravenscourt", "Elmstead", "Kestrel Hill", "Ashcombe", "Brightwater",
      "Copperfield", "Dunmore", "Fernleigh", "Greyhaven", "Hollowmere",
      "Larkspur", "Millbrook", "Oakhurst", "Redcliffe", "Stonebridge",
      "Thornbury", "Willowmere", "Foxglove",
    ],
    kinds: [
      "{p} Laboratory", "{p} Institute", "{p} Research Laboratory",
      "{p} Science Institute", "{p} Experimental Station", "{p} Physical Laboratory",
    ],
  },
  de: {
    given: [
      "Lotte", "Friedrich", "Greta", "Otto", "Helene", "Emil", "Clara", "Karl",
      "Ida", "Wilhelm", "Margarete", "Ludwig", "Paula", "Hermann", "Elsa",
      "Heinrich", "Frieda", "Gustav", "Martha", "Konrad", "Anna", "Albrecht",
      "Hedwig", "Oskar",
    ],
    surnames: [
      "Weber", "Lenz", "Vogel", "Kern", "Maurer", "Hartmann", "Brandt", "Fischer",
      "Gerber", "Hofmann", "Krüger", "Lorenz", "Neumann", "Richter", "Schäfer",
      "Seidel", "Ulrich", "Wagner", "Zimmermann", "Becker", "Engel", "Frank",
      "Haas", "Roth",
    ],
    places: [
      "am Lindenhof", "Falkenberg", "Rheintal", "Morgenstern", "am Silberbach",
      "Eichenwald", "am Schwanensee", "Waldeck", "Sonnenhang", "am Mühlbach",
      "Rosenau", "Birkenfeld", "Kranichstein", "am Hohen Ufer", "Lerchenberg",
      "Tannenhöhe", "am Brunnen", "Wiesental", "Adlerhorst", "Fichtelberg",
    ],
    kinds: [
      "Labor {p}", "Forschungsinstitut {p}", "Versuchslabor {p}",
      "Laboratorium {p}", "Institut {p}", "Versuchsstation {p}",
    ],
  },
  fr: {
    given: [
      "Élise", "Jules", "Lucie", "Henri", "Madeleine", "Armand", "Marthe",
      "Gaston", "Hélène", "Lucien", "Berthe", "Émile", "Jeanne", "Octave",
      "Germaine", "Félix", "Marguerite", "Léon", "Odette", "Raoul", "Suzanne",
      "Victor", "Irène", "Edmond",
    ],
    surnames: [
      "Marceau", "Ferrand", "Delorme", "Aubert", "Vasseur", "Lenoir", "Bonnet",
      "Chauvin", "Dufresne", "Fabre", "Garnier", "Lambert", "Mercier", "Perrin",
      "Rivière", "Simonet", "Thibault", "Vidal", "Barbier", "Clément", "Duval",
      "Fournier", "Leclerc", "Moreau",
    ],
    places: [
      "des Tilleuls", "du Val d’Or", "de Belle-Rive", "des Hautes Plaines",
      "de l’Aurore", "de Montbrun", "des Glycines", "du Clos Fleuri",
      "de Beaulieu", "des Saules", "du Mont Clair", "de la Roseraie",
      "des Marronniers", "du Vieux Port", "de Sainte-Claire", "des Cèdres",
      "de la Pointe", "du Bois Joli", "de Haute-Fontaine", "des Peupliers",
    ],
    kinds: [
      "Laboratoire {p}", "Institut {p}", "Station expérimentale {p}",
      "Centre d’études {p}", "Observatoire {p}",
    ],
  },
  es: {
    given: [
      "Inés", "Rafael", "Teresa", "Julián", "Elena", "Mateo", "Carmen", "Joaquín",
      "Dolores", "Ignacio", "Pilar", "Ramón", "Mercedes", "Tomás", "Rosario",
      "Fernando", "Amparo", "Gonzalo", "Consuelo", "Emilio", "Lucía", "Alonso",
      "Beatriz", "Santiago",
    ],
    surnames: [
      "Salvatierra", "Robles", "Valdés", "Montes", "Castañeda", "Olmedo",
      "Aranda", "Bermúdez", "Cabrera", "Durán", "Escobar", "Fuentes", "Gallardo",
      "Herrera", "Iglesias", "Lozano", "Medina", "Navarro", "Ortega", "Pardo",
      "Quintana", "Rivas", "Serrano", "Vega",
    ],
    places: [
      "del Olivar", "de Sierra Clara", "de Río Cobre", "de Valverde",
      "del Horizonte", "del Álamo", "de los Naranjos", "de Peña Alta",
      "del Mirador", "de Fuentesanta", "de la Alameda", "del Encinar",
      "de Monteluz", "de las Salinas", "del Pinar", "de Villablanca",
      "de la Ribera", "del Castañar", "de Aguaviva", "de los Cipreses",
    ],
    kinds: [
      "Laboratorio {p}", "Instituto {p}", "Centro de Estudios {p}",
      "Estación Experimental {p}", "Laboratorio de Física {p}",
    ],
  },
  nl: {
    given: [
      "Johanna", "Pieter", "Anna", "Hendrik", "Cornelia", "Willem", "Geertruida",
      "Jacob", "Maria", "Dirk", "Aaltje", "Cornelis", "Elisabeth", "Gerrit",
      "Hendrika", "Jan", "Catharina", "Klaas", "Wilhelmina", "Frederik",
      "Margaretha", "Adriaan", "Neeltje", "Lucas",
    ],
    surnames: [
      "van Vliet", "de Groot", "Vermeer", "van Dalen", "van Leeuwen", "Koster",
      "Bakker", "de Boer", "Dekker", "van den Berg", "Hoekstra", "Jansen",
      "de Jong", "Kuipers", "Mulder", "Prins", "Schouten", "Smit", "Visser",
      "de Wit", "van Dijk", "Bosman", "Brouwer", "Verhoeven",
    ],
    places: [
      "aan de IJssel", "Duinzicht", "De Linde", "Zilvermeer", "Veldhorst",
      "De Wilgen", "aan de Vecht", "Heidezoom", "De Eendracht", "Lindenhof",
      "aan het Spaarne", "Bloemendaal", "De Morgenster", "Waterland",
      "Zonnehoeve", "De Kraanvogel", "Oosterhout", "aan de Maas",
      "Elzenburg", "De Vlijt",
    ],
    kinds: [
      "Laboratorium {p}", "Onderzoeksinstituut {p}", "Proefstation {p}",
      "Wetenschapsinstituut {p}", "Studiecentrum {p}",
    ],
  },
  it: {
    given: [
      "Lucia", "Carlo", "Ada", "Giulio", "Teresa", "Enrico", "Clelia", "Vittorio",
      "Giuseppina", "Arturo", "Elvira", "Ettore", "Rosa", "Alberto", "Matilde",
      "Federico", "Bianca", "Guido", "Margherita", "Ugo", "Caterina", "Silvio",
      "Adele", "Bruno",
    ],
    surnames: [
      "Bellini", "Moretti", "Valentini", "Serra", "Venturi", "Fontana", "Rinaldi",
      "Conti", "Galli", "Lombardi", "Marchetti", "Neri", "Pellegrini", "Ricci",
      "Sartori", "Testa", "Vitale", "Barbieri", "Caruso", "De Santis", "Ferraro",
      "Gentile", "Mancini", "Orlando",
    ],
    places: [
      "del Glicine", "di Vallechiara", "di Rocca Bianca", "del Belvedere",
      "dell’Alba", "del Lago", "dei Cipressi", "di Monteverde", "della Fonte",
      "di Poggio Sereno", "del Castagneto", "di Santa Lucia", "delle Rose",
      "di Colle Alto", "del Faro", "di Pietrasanta", "dei Mandorli",
      "di Valle Aurea", "della Torre", "degli Ulivi",
    ],
    kinds: [
      "Laboratorio {p}", "Istituto {p}", "Stazione Sperimentale {p}",
      "Centro di Studi {p}", "Laboratorio di Fisica {p}",
    ],
  },
} satisfies Record<Lang, NameParts>;

/** Picks one combination of two lists from a roll in [0, 1). */
const combine = <A, B>(roll: number, as: readonly A[], bs: readonly B[]): [A, B] => {
  const n = Math.min(as.length * bs.length - 1, Math.floor(roll * as.length * bs.length));
  return [as[n % as.length], bs[Math.floor(n / as.length)]];
};

/** How many different founder and laboratory names a language can suggest. */
export function careerNameCounts(lang: Lang) {
  const { given, surnames, places, kinds } = names[lang];
  return { founders: given.length * surnames.length, labs: places.length * kinds.length };
}

export function suggestedCareerNames(
  lang: Lang,
  [founderRoll, labRoll]: readonly [number, number],
) {
  const { given, surnames, places, kinds } = names[lang];
  const [first, last] = combine(founderRoll, given, surnames);
  const [place, kind] = combine(labRoll, places, kinds);
  return {
    founder: `${first} ${last}`,
    lab: kind.replace("{p}", place),
  };
}
