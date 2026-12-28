import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { FRAMEWORKS, frameworkOf, plainName } from "#lib/bench/contract";
import { PRIVACY_EFFECTIVE } from "#lib/i18n/privacy";
import {
    duel,
    headToHead,
    latestPairs,
    marginOf,
    pairOf,
    pairPath,
    pairSlug,
    pairsOf,
} from "#lib/results/headtohead";
import { parseResult, type Result } from "#lib/results/markdown";
import { sitemapPaths, sitemapXml } from "#lib/results/sitemap";
import { storyOf } from "#lib/results/story";
import { POPULAR_PAIRS, popularPairs } from "#lib/site";

const fw = (id: string) => {
    const f = frameworkOf(id);
    if (!f) throw new Error(id);
    return f;
};

/** A result where every route has the given rps and latency, and nothing else differs. */
function result(id: string, rps: number, p99 = 100, errors = 0): Result {
    return {
        client: [
            { action: "create", ms: 100 },
            { action: "update", ms: 40 },
        ],
        jsKb: 50,
        meta: {
            date: "2026-12-07T00:00:00.000Z",
            duration: "15s",
            framework: id,
            host: "test",
            name: fw(id).name,
            oha: "1",
            runtime: "node",
            version: "1",
        },
        server: ["serialize", "process", "ssr"].map((route) => ({
            c: 1024,
            cpu: 100,
            errors,
            mem: 200,
            p50: p99 / 2,
            p90: p99,
            p99,
            route,
            rps,
        })),
    };
}

describe("margins", () => {
    test("buckets: tie under 5%, edge under 25%, clear under 2×, wide under 5×, rout beyond", () => {
        expect(marginOf(1)).toBe("tie");
        expect(marginOf(1.049)).toBe("tie");
        expect(marginOf(1.05)).toBe("edge");
        expect(marginOf(1.24)).toBe("edge");
        expect(marginOf(1.25)).toBe("clear");
        expect(marginOf(1.99)).toBe("clear");
        expect(marginOf(2)).toBe("wide");
        expect(marginOf(4.9)).toBe("wide");
        expect(marginOf(5)).toBe("rout");
    });

    test("a duel knows which way is better", () => {
        expect(duel(200, 100, true)).toMatchObject({ better: "a", ratio: 2 });
        expect(duel(200, 100, false)).toMatchObject({ better: "b", ratio: 2 });
        expect(duel(101, 100, true)).toMatchObject({
            better: null,
            margin: "tie",
        });
        expect(duel(0, 10, true).better).toBe("b");
    });
});

describe("pairs", () => {
    test("every pair of the suite once, in suite order, with a slug that resolves back", () => {
        const pairs = pairsOf();
        const n = FRAMEWORKS.length;
        expect(pairs.length).toBe((n * (n - 1)) / 2);
        const slugs = pairs.map(([a, b]) => pairSlug(a, b));
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const [a, b] of pairs) {
            expect(FRAMEWORKS.indexOf(a)).toBeLessThan(FRAMEWORKS.indexOf(b));
            expect(pairOf(pairSlug(a, b))).toEqual([a, b]);
        }
        expect(pairOf("nextjs-vs-sveltekit-node")).toBeUndefined();
    });

    test("only measured frameworks get pairs", () => {
        const some = [fw("nextjs"), fw("sveltekit-node"), fw("laravel-go")];
        expect(pairsOf(some).map(([a, b]) => pairSlug(a, b))).toEqual([
            "laravel-go-vs-sveltekit-node",
            "laravel-go-vs-nextjs",
            "sveltekit-node-vs-nextjs",
        ]);
    });
});

describe("where head-to-heads live and which ones are listed", () => {
    test("a head-to-head sits at the root of Saitobench, not under /benchmarks", () => {
        expect(pairPath(fw("sveltekit-node"), fw("nextjs"))).toBe(
            "/sveltekit-node-vs-nextjs/",
        );
    });

    test("the newest six pairs come first, a pair being as new as its later run", () => {
        const dated = (id: string, date: string) => {
            const r = result(id, 1000);
            return { ...r, meta: { ...r.meta, date } };
        };
        const results = [
            dated("laravel-php", "2026-01-01T00:00:00.000Z"),
            dated("laravel-go", "2026-01-02T00:00:00.000Z"),
            dated("tanstack-start", "2026-01-03T00:00:00.000Z"),
            dated("sveltekit-node", "2026-01-04T00:00:00.000Z"),
            dated("nextjs", "2026-03-01T00:00:00.000Z"),
        ];
        const slugs = latestPairs(results).map(([a, b]) => pairSlug(a, b));
        expect(slugs).toHaveLength(6);
        // Every pair with Next.js (the newest run) first, in suite order, then the next newest.
        expect(slugs.slice(0, 4)).toEqual([
            "laravel-php-vs-nextjs",
            "laravel-go-vs-nextjs",
            "tanstack-start-vs-nextjs",
            "sveltekit-node-vs-nextjs",
        ]);
        expect(slugs.slice(4)).toEqual([
            "laravel-php-vs-sveltekit-node",
            "laravel-go-vs-sveltekit-node",
        ]);
        expect(latestPairs(results.slice(0, 2))).toHaveLength(1);
    });

    test("every popular head-to-head in the navbar is a real pair page", () => {
        expect(popularPairs()).toHaveLength(POPULAR_PAIRS.length);
        for (const [a, b] of popularPairs())
            expect(pairOf(pairSlug(a, b))).toEqual([a, b]);
    });
});

describe("verdict", () => {
    const a = fw("sveltekit-node");
    const b = fw("nextjs");

    test("equal numbers are a tie with no winner", () => {
        const h = headToHead(a, b, result(a.id, 1000), result(b.id, 1000));
        expect(h.overall).toMatchObject({ margin: "tie", winner: null });
    });

    test("the side that serves more, faster, wins, and the margin grows with the gap", () => {
        const slight = headToHead(
            a,
            b,
            result(a.id, 1100, 95),
            result(b.id, 1000),
        );
        expect(slight.overall.winner).toBe("a");
        expect(slight.overall.margin).toBe("edge");

        const far = headToHead(a, b, result(a.id, 100), result(b.id, 1000, 20));
        expect(far.overall.winner).toBe("b");
        expect(["wide", "rout"]).toContain(far.overall.margin);
    });

    test("the story names the winner in both languages and fits the margin", () => {
        const h = headToHead(a, b, result(a.id, 3000, 20), result(b.id, 500));
        for (const lang of ["en", "id"] as const) {
            const s = storyOf(h, lang);
            expect(s.lede).toContain(plainName(a));
            expect(s.badge).toContain(plainName(a));
            expect(s.routes.map((r) => r.route)).toEqual([
                "serialize",
                "process",
                "ssr",
            ]);
            expect(s.description).toContain(plainName(b));
        }
        expect(h.overall.margin).toBe("wide");
        expect(storyOf(h, "en").lede).toContain("far ahead");
    });

    test("a tie says so and doesn't crown anyone", () => {
        const h = headToHead(a, b, result(a.id, 1000), result(b.id, 1010));
        const s = storyOf(h, "en");
        expect(s.lede).toContain("level");
        expect(s.pick[0]).toContain("draw");
        expect(s.pick[1]).toContain("first prompt");
    });

    test("the verdict tells a vibe coder which framework to name in the first prompt", () => {
        const h = headToHead(a, b, result(a.id, 3000), result(b.id, 1000));
        const winner = storyOf(h, "en").pick.find((p) =>
            p.includes("first prompt"),
        );
        expect(winner).toContain(plainName(a));
        expect(
            storyOf(h, "id").pick.some((p) => p.includes("prompt pertama")),
        ).toBe(true);
    });

    test("dropped requests are reported for the side that dropped them", () => {
        const h = headToHead(
            a,
            b,
            result(a.id, 1000, 100, 25),
            result(b.id, 1000),
        );
        const text = storyOf(h, "en").routes[0].paragraphs.join(" ");
        expect(text).toContain(`${plainName(a)} also failed 25 requests`);
    });
});

describe("committed results", () => {
    const dir = join(import.meta.dir, "../../benchmarks");
    const results = [...new Bun.Glob("*.md").scanSync(dir)].map((file) =>
        parseResult(
            require("node:fs").readFileSync(join(dir, file), "utf8"),
            file,
        ),
    );

    test("every pair of committed results makes a full story in both languages", () => {
        const byId = new Map(results.map((r) => [r.meta.framework, r]));
        const measured = FRAMEWORKS.filter((f) => byId.has(f.id));
        for (const [x, y] of pairsOf(measured)) {
            const rx = byId.get(x.id);
            const ry = byId.get(y.id);
            if (!rx || !ry) throw new Error("missing result");
            const h = headToHead(x, y, rx, ry);
            for (const lang of ["en", "id"] as const) {
                const s = storyOf(h, lang);
                for (const text of [s.lede, s.badge, ...s.pick, ...s.client])
                    expect(text).not.toMatch(/\{|undefined|NaN/);
            }
        }
    });

    test("the sitemap lists home, benchmarks, the privacy policy and every pair in both languages with alternates", () => {
        const ids = results.map((r) => r.meta.framework);
        const measured = FRAMEWORKS.filter((f) => ids.includes(f.id));
        const paths = sitemapPaths(measured);
        const runs = Object.fromEntries(ids.map((id) => [id, "2026-12-01"]));
        const [x, y] = measured;
        if (!x || !y) throw new Error("need two results");
        runs[x.id] = "2026-12-07";
        const xml = sitemapXml(runs);
        expect(xml.match(/<url>/g)?.length).toBe(paths.length * 2);
        // Chrome shows bare text when a sitemap has xhtml:link and no stylesheet.
        expect(xml).toContain(
            '<?xml-stylesheet type="text/css" href="/sitemap.css"?>',
        );
        // Each page's lastmod is the latest run it shows.
        const lastmodOf = (path: string) =>
            xml.match(
                new RegExp(
                    `<loc>https://saitobench.azvya.dev/en${path}</loc>\\s*<lastmod>([\\d-]+)</lastmod>`,
                ),
            )?.[1];
        expect(lastmodOf("/")).toBe("2026-12-07");
        expect(lastmodOf("/privacy/")).toBe(PRIVACY_EFFECTIVE);
        expect(lastmodOf(pairPath(x, y))).toBe("2026-12-07");
        const rest = measured.filter((f) => f.id !== x.id);
        if (rest[0] && rest[1])
            expect(lastmodOf(pairPath(rest[0], rest[1]))).toBe("2026-12-01");
        expect(xml).toContain(
            "<loc>https://saitobench.azvya.dev/benchmarks/</loc>",
        );
        expect(xml).toContain('hreflang="x-default"');
    });
});
