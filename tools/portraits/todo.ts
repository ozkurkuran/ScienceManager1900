/** Writes docs/PORTRAITS-TODO.md: profiles without a sketch, with the reason. npx tsx tools/portraits/todo.ts */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { historicalProfiles } from "../../packages/engine";
const slug = (n: string) => n.normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const reasons = new Map<string, string>();
for (const line of readFileSync("docs/PORTRAITS.md", "utf8").split(/\r?\n/)) {
  const m = /^- (.+?) — (.+)$/.exec(line);
  if (m) reasons.set(m[1], m[2]);
}
const people = new Map<string, { name: string; start: number; end: number; fields: string }>();
for (const p of historicalProfiles) if (!people.has(p.name)) people.set(p.name, { name: p.name, start: p.start, end: p.end, fields: p.fields.join("/") });
const missing = [...people.values()].filter((p) => !existsSync(`apps/web/src/portraits/${slug(p.name)}.svg`)).sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
const why = (name: string) => reasons.get(name) ?? "Serbest lisanslı yeni kaynak gerekli";
const rows = missing.map((p) => `| ${p.name} | ${slug(p.name)}.svg | ${p.start}–${p.end} | ${p.fields} | ${why(p.name)} |`);
writeFileSync("docs/PORTRAITS-TODO.md", `# Eksik portre eskizleri

Eskizi olmayan tarihi profiller: **${missing.length}** / ${people.size} kişi. Liste \`npx tsx tools/portraits/todo.ts\` ile üretilir.

## Nasıl yapılır

1. **Kaynak görsel.** Yalnız Wikimedia Commons'ta kamu malı (Public domain, PD-old, PD-US, CC0) görsel kullan. CC BY / CC BY-SA kullanma: eskiz türev eser olur ve lisans yükümlülüğü doğar. Yaşayan kişiler için çoğunlukla uygun görsel yoktur; o zaman kişiyi atla ve nedenini listeye yaz. Wikipedia'nın ana görselinin lisansı uygunsuzsa kişinin Commons kategorisine bak (ör. ölüm yılı 1955'ten eski fotoğraflar, devlet/NASA/Nobel arşivi kareleri, eski gravür ve tablolar).
2. **Yüz ve kırpma.** Yüz görünür ve öne dönük (veya yan profil) olmalı. Grup fotoğrafında yalnız hedef kişi kırpılmalı. Kırpma 240×300 (4:5) kutuya yüzün genişliğinin yaklaşık 2,1 katıyla yapılır; baş kutunun üst-orta bölümünde olur.
3. **Eskiz.** \`tools/portraits/sketch.py\` içindeki \`sketch_svg\` ile üretilir: gri ton → kontrast → "color dodge" kalem etkisi → vinyet → üç mürekkep katmanı (açık, orta, koyu) → vektör yol. Çıktı yalnız \`<svg viewBox="0 0 240 300">\` ve \`<path>\` içerir; \`<image>\`, base64, \`<script>\`, harici bağ yoktur (testle denetlenir). Fotoğraf çerçevesi, paspartu, yazı, ekipman ve arka plan çizgileri kalmamalı; kalırsa kırpmayı sıkılaştır veya elle temizle.
4. **El çizimi de olur.** Uygun görsel yoksa ama kişi tarihî olarak iyi belgelenmişse, aynı biçimde (240×300 viewBox, krem zemin üzerinde #1f1a16, #4a3f35, #7d6f5f mürekkep tonları, sadece \`<path>\`) elle SVG çizilebilir. Benzerlik gerçek portrelere dayanmalı; hayal ürünü yüz çizme.
5. **Dosya adı.** \`apps/web/src/portraits/<slug>.svg\`. Slug: adın NFKD ayrıştırılıp ASCII dışı karakterlerin atılması, küçük harf, harf-rakam dışının "-" yapılması (ör. "Marie Skłodowska-Curie" → \`marie-skodowska-curie\`). Aynı kişi birden fazla adla geçiyorsa (Marie Curie / Marie Skłodowska-Curie, Hideki Yukawa vb.) her ad için dosya gerekir.
6. **Kayıt.** \`tools/portraits/build.py\` kullanıyorsan \`docs/PORTRAITS.md\` otomatik güncellenir. Elle eklediysen o dosyaya kişi, kaynak dosya bağlantısı, lisans ve sanatçıyı ekle.
7. **Doğrula.** \`npx vitest run tests/sketch-portraits.test.ts\` (vektör mü, adı bir profile ait mi), \`npx tsc --noEmit\`, \`npx playwright test tests/sketch-portrait.spec.ts\`. Sonra \`npx tsx tools/portraits/todo.ts\` ile bu listeyi yenile. Sürüm ve yayın akışı için kökteki README.md dosyasına uy.

## Eksik kişiler

| Kişi | Dosya | Etkin yıllar | Dal | Neden eksik |
|---|---|---|---|---|
${rows.join("\n")}
`);
console.log(missing.length, "/", people.size);
