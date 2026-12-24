// Draws the 1200x630 link preview from the project's own banner art.
// Usage: node tools/share-image.mjs   (needs `npx playwright install chromium` once)
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp"; // installed with wrangler

const OUT = "apps/web/public/assets/share.png";
const data = (type, file) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const font = (family, weight, file) =>
  `@font-face{font-family:${family};font-weight:${weight};src:url(${data("font/woff2", "node_modules/@fontsource/" + file)})}`;

const html = `<!doctype html><meta charset="utf-8"><style>
${font("ShareSerif", 600, "source-serif-4/files/source-serif-4-latin-600-normal.woff2")}
${font("ShareSans", 400, "ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2")}
${font("ShareMono", 400, "ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2")}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#081425;color:#f4efe4}
img{position:absolute;left:0;top:192px;width:1200px;-webkit-mask:linear-gradient(transparent,#000 12%)}
header{position:absolute;left:56px;right:56px;top:40px;z-index:1}
.name{font:600 34px/1 ShareSerif}.name b{color:#e2b866}
h1{margin:26px 0 0;font:600 56px/1.12 ShareSerif;letter-spacing:-.01em}
p{position:absolute;right:0;top:6px;margin:0;font:400 25px/1 ShareSans;color:#c3cede}
.year{position:absolute;top:601px;width:240px;margin-left:-120px;text-align:center;font:400 19px/1 ShareMono;color:#e2b866}
</style>
<header><div class="name">ScienceManager<b>1900</b></div>
<h1>Rent a room in 1900.<br>Live through 127 years of science.</h1>
<p>Free and open source · plays in your browser</p></header>
<img src="${data("image/jpeg", "docs/readme/banner.jpg")}">
${["1900", "1955", "2020", "Future lab"].map((y, i) => `<span class="year" style="left:${150 + i * 300}px">${y}</span>`).join("")}`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  // The palette keeps the file small enough for link previews.
  await sharp(await page.screenshot()).png({ palette: true, quality: 95, effort: 10 }).toFile(OUT);
} finally {
  await browser.close();
}
