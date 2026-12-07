// Writes build/saitobench/sitemap.xml after `vite build`: every page in both languages, from the committed
// results. azvya.dev's robots.txt points crawlers at it.
import { join } from "node:path";
import { parseResult } from "#lib/results/markdown.js";
import { sitemapXml } from "#lib/results/sitemap.js";

const root = join(import.meta.dir, "..");
const results = await Promise.all(
    [...new Bun.Glob("*.md").scanSync(join(root, "benchmarks"))].map(
        async (file) =>
            parseResult(
                await Bun.file(join(root, "benchmarks", file)).text(),
                `benchmarks/${file}`,
            ),
    ),
);
const lastmod =
    results
        .map((r) => r.meta.date.slice(0, 10))
        .sort()
        .at(-1) ?? new Date().toISOString().slice(0, 10);
const xml = sitemapXml(
    results.map((r) => r.meta.framework),
    lastmod,
);
await Bun.write(join(root, "build/saitobench/sitemap.xml"), xml);
console.log(`sitemap: ${xml.match(/<url>/g)?.length ?? 0} urls`);
