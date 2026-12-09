// Draws the social preview cards (src/lib/results/og.ts) into static/saitobench/og/<lang>/<key>.png
// with Playwright's Chromium and the site's own fonts. Run it after `bun run bench` changes results;
// tests/unit/og.test.ts fails when a page has no card.
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { locales } from "#lib/paraglide/runtime.js";
import { parseResult } from "#lib/results/markdown";
import { OG_SIZE, type OgCard, ogCards } from "#lib/results/og";
import { LOGO } from "../src/lib/components/logo-paths.ts";

const root = join(import.meta.dir, "..");
const fonts = join(root, "static/saitobench/fonts");
const out = join(root, "static/saitobench/og");

const face = async (family: string, file: string, weight = 400) =>
    `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${(
        await readFile(join(fonts, file))
    ).toString("base64")}) format("woff2");}`;

const css = [
    await face("Display", "archivo-black-400.14bcba69.woff2"),
    await face("Sans", "archivo-700.a8bf8692.woff2", 700),
    await face("Mono", "space-mono-700.53833ddb.woff2", 700),
].join("");

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// The Saitobench wordmark in paper ink on the ink bar, the balloon in brand red.
const wordmark = `<svg viewBox="${LOGO.viewBox}" height="46"><path d="${LOGO.ink}" fill="#ece4d2"/><circle cx="${LOGO.balloon.cx}" cy="${LOGO.balloon.cy}" r="${LOGO.balloon.r}" fill="#cf3427"/><ellipse cx="${LOGO.shine.cx}" cy="${LOGO.shine.cy}" rx="${LOGO.shine.rx}" ry="${LOGO.shine.ry}" fill="#f3c9c2" transform="rotate(-40 ${LOGO.shine.cx} ${LOGO.shine.cy})"/></svg>`;

const balloon = (x: number, y: number, r: number, color: string) =>
    `<i class="b" style="left:${x}px;top:${y}px;width:${r * 2}px;height:${r * 2}px;background:${color}"></i>`;

// Azvya.dev design system: paper #ece4d2, ink #1c1915, red-ink #a8281d, Archivo Black, Archivo and Space Mono.
const html = (card: OgCard) => `<!doctype html><html><head><style>${css}
*{box-sizing:border-box;margin:0}
body{width:${OG_SIZE.width}px;height:${OG_SIZE.height}px;background:#ece4d2;color:#1c1915;font-family:Sans,sans-serif;position:relative;overflow:hidden}
.b{position:absolute;border-radius:50%}
.b::before{content:"";position:absolute;top:18%;left:14%;width:28%;height:16%;background:rgba(255,255,255,.55);border-radius:999px;transform:rotate(-40deg)}
.bar{position:absolute;left:0;right:0;bottom:0;height:104px;background:#1c1915;color:#ece4d2;display:flex;align-items:center;justify-content:space-between;padding:0 64px;
 font-family:Mono,monospace;font-weight:700;font-size:24px;letter-spacing:.04em;text-transform:uppercase}
main{position:absolute;left:64px;right:250px;top:56px;bottom:150px;display:flex;flex-direction:column;justify-content:center;gap:26px}
.kicker{font-family:Mono,monospace;font-weight:700;font-size:26px;letter-spacing:.06em;text-transform:uppercase;color:#a8281d}
main>*{flex-shrink:0}
h1{font-family:Display,sans-serif;font-weight:400;line-height:.95;font-size:80px;letter-spacing:-.02em;text-transform:uppercase}
.line{align-self:flex-start;background:#a8281d;color:#ece4d2;border:3px solid #1c1915;border-radius:3px;padding:14px 28px;
 font-family:Sans,sans-serif;font-weight:700;font-size:30px;box-shadow:6px 6px 0 #1c1915;max-width:1066px;white-space:nowrap;overflow:hidden}
</style></head><body>
${balloon(1006, 48, 74, "#cf3427")}${balloon(966, 214, 34, "#c8972f")}${balloon(1100, 236, 24, "#2e7a55")}
<main><p class="kicker">${esc(card.kicker)}</p><h1>${esc(card.title)}</h1><p class="line">${esc(card.line)}</p></main>
<div class="bar">${wordmark}<span>azvya.dev/saitobench</span></div>
<script>
const main=document.querySelector("main"),h=document.querySelector("h1"),l=document.querySelector(".line");
const used=()=>[...main.children].reduce((n,c)=>n+c.offsetHeight,0)+26*(main.children.length-1);
let t=30;while(l.scrollWidth>l.clientWidth+1&&t>20){t-=2;l.style.fontSize=t+"px"}
let s=80;while(used()>main.clientHeight&&s>40){s-=4;h.style.fontSize=s+"px"}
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
