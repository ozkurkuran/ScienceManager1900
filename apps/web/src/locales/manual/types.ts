export type ManualItem = {
  /** Short heading of the mechanic or question. */
  heading: string;
  /** Detailed explanation in plain prose. */
  body: string;
  /** Optional formula / exact calculation line (monospace box). */
  formula?: string;
  /** Optional "what happens if..." cause-and-effect bullet points. */
  effects?: string[];
};

export type ManualSection = {
  id: string;
  title: string;
  summary: string;
  items: ManualItem[];
};

export type ManualContent = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  expandAll: string;
  collapseAll: string;
  noResults: string;
  formulaLabel: string;
  effectsLabel: string;
  tocLabel: string;
  sectionCountLabel: string;
  note: string;
  sections: ManualSection[];
};
