// Draws the social preview cards (src/lib/results/og.ts) into static/saitobench/og/<lang>/<key>.png
// with Playwright's Chromium and the site's own fonts. Run it after `bun run bench` changes results;
// tests/unit/og.test.ts fails when a page has no card.
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { locales } from "#lib/paraglide/runtime.js";
import { parseResult } from "#lib/results/markdown.js";
import { OG_SIZE, type OgCard, ogCards } from "#lib/results/og.js";

const root = join(import.meta.dir, "..");
const fonts = join(root, "static/saitobench/fonts");
const out = join(root, "static/saitobench/og");

const face = async (family: string, file: string, weight = 400) =>
    `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${(
        await readFile(join(fonts, file))
    ).toString("base64")}) format("woff2");}`;

const css = [
    await face("Dela", "dela-gothic-one-400-latin.woff2"),
    await face("Dela", "dela-gothic-one-400-latin-ext.woff2"),
    await face("Zen", "zen-kaku-gothic-new-700-latin.woff2", 700),
    await face("Round", "m-plus-rounded-1c-800-latin.woff2", 800),
    await face("Mono", "martian-mono-latin.woff2"),
].join("");

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const html = (card: OgCard) => `<!doctype html><html><head><style>${css}
*{box-sizing:border-box;margin:0}
body{width:${OG_SIZE.width}px;height:${OG_SIZE.height}px;background:#f4ecd8;color:#1d2a6e;font-family:Zen,sans-serif;position:relative;overflow:hidden;
 background-image:linear-gradient(#1d2a6e14 1px,transparent 1px),linear-gradient(90deg,#1d2a6e14 1px,transparent 1px);background-size:30px 30px}
.dots{position:absolute;right:-110px;top:-110px;width:320px;height:320px;border-radius:50%;
 background-image:radial-gradient(#e0333c 32%,transparent 34%);background-size:16px 16px}
.bar{position:absolute;left:0;right:0;bottom:0;height:96px;background:#1d2a6e;color:#f4ecd8;display:flex;align-items:center;justify-content:space-between;padding:0 64px;
 font-family:Mono,monospace;font-size:26px}
.bar b{font-family:Dela,sans-serif;font-weight:400;font-size:34px;letter-spacing:.01em}
main{position:absolute;left:64px;right:64px;top:64px;bottom:150px;display:flex;flex-direction:column;justify-content:center;gap:28px}
.kicker{font-family:Round,sans-serif;font-weight:800;font-size:28px;letter-spacing:.04em;text-transform:uppercase;color:#c4222c}
main>*{flex-shrink:0}
h1{font-family:Dela,sans-serif;font-weight:400;line-height:1.08;font-size:84px;max-width:1000px}
.line{align-self:flex-start;background:#c4222c;color:#f4ecd8;border:4px solid #1d2a6e;border-radius:999px;padding:12px 30px;
 font-family:Round,sans-serif;font-weight:800;font-size:32px;box-shadow:6px 6px 0 #1d2a6e;max-width:1066px;white-space:nowrap;overflow:hidden}
</style></head><body><div class="dots"></div>
<main><p class="kicker">${esc(card.kicker)}</p><h1>${esc(card.title)}</h1><p class="line">${esc(card.line)}</p></main>
<div class="bar"><b>saitobench</b><span>azvya.dev/saitobench</span></div>
<script>
const main=document.querySelector("main"),h=document.querySelector("h1"),l=document.querySelector(".line");
const used=()=>[...main.children].reduce((n,c)=>n+c.offsetHeight,0)+28*(main.children.length-1);
let t=32;while(l.scrollWidth>l.clientWidth+1&&t>20){t-=2;l.style.fontSize=t+"px"}
let s=84;while(used()>main.clientHeight&&s>40){s-=4;h.style.fontSize=s+"px"}
</script></body></html>`;

const results = await Promise.all(
    [...new Bun.Glob("*.md").scanSync(join(root, "benchmarks"))].map(
        async (file) =>
            parseResult(
                await Bun.file(join(root, "benchmarks", file)).text(),
                `benchmarks/${file}`,
            ),
    ),
);

await rm(out, { force: true, recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: OG_SIZE });
let n = 0;
for (const lang of locales) {
    await mkdir(join(out, lang), { recursive: true });
    for (const card of ogCards(results, lang)) {
        await page.setContent(html(card), { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(out, lang, `${card.key}.png`) });
        n++;
    }
}
await browser.close();
console.log(`og: ${n} cards`);
