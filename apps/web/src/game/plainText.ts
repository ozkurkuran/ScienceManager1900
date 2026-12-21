/** Grafik rule 10: UI text never shows circumflex letters ("tezgahı", "hala"). */
const PLAIN: Record<string, string> = {
  "\u00e2": "a", "\u00ee": "i", "\u00fb": "u", "\u00f4": "o",
  "\u00c2": "A", "\u00ce": "I", "\u00db": "U", "\u00d4": "O",
};
export function noCircumflex(text: string): string {
  return text.replace(/[\u00e2\u00ee\u00fb\u00f4\u00c2\u00ce\u00db\u00d4]/g, (c) => PLAIN[c]);
}
