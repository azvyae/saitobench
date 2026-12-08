import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALE_COOKIE } from "azvya-network/locale";
import { FRAMEWORKS } from "#lib/bench/contract.js";
import { parseResult } from "#lib/results/markdown.js";
import { OG_SIZE, ogCards, ogImageUrl } from "#lib/results/og.js";
import { sitemapPaths } from "#lib/results/sitemap.js";
import { PARAGLIDE } from "../../paraglide.config.ts";

const root = join(import.meta.dir, "../..");
const results = [
    ...new Bun.Glob("*.md").scanSync(join(root, "benchmarks")),
].map((file) =>
    parseResult(
        readFileSync(join(root, "benchmarks", file), "utf8"),
        `benchmarks/${file}`,
    ),
);

describe("social preview cards", () => {
    test("every page in the sitemap has a drawn card in both languages (run `bun run og` after a bench)", () => {
        const measured = FRAMEWORKS.filter((f) =>
            results.some((r) => r.meta.framework === f.id),
        );
        for (const lang of ["en", "id"] as const) {
            const cards = ogCards(results, lang);
            expect(cards.length).toBe(sitemapPaths(measured).length);
            for (const card of cards) {
                const file = join(
                    root,
                    "static/saitobench/og",
                    lang,
                    `${card.key}.png`,
                );
                expect(existsSync(file)).toBe(true);
                // PNG header: width and height at bytes 16..24.
                const png = readFileSync(file);
                expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
                    OG_SIZE.width,
                    OG_SIZE.height,
                ]);
                expect(card.title).not.toMatch(/\{|undefined|NaN/);
                expect(card.line).not.toMatch(/\{|undefined|NaN/);
            }
        }
    });

    test("cards speak the page's language and live on azvya.dev", () => {
        const [en] = ogCards(results, "en");
        const [id] = ogCards(results, "id");
        expect(en.title).not.toBe(id.title);
        expect(ogImageUrl("id", "home")).toBe(
            "https://azvya.dev/saitobench/og/id/home.png",
        );
    });
});

test("the language cookie is the one every azvya.dev product shares", () => {
    expect(PARAGLIDE.cookieName).toBe(LOCALE_COOKIE);
    expect(PARAGLIDE.strategy).toEqual(["url", "cookie", "baseLocale"]);
});
