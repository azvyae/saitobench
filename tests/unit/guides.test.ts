import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FRAMEWORKS, frameworkOf } from "#lib/bench/contract";
import {
    GUIDE_COPY,
    GUIDES_HUB,
    GUIDES_UPDATED,
    guideBody,
} from "#lib/i18n/guides";
import { GUIDE_SLUGS, GUIDES_PATH, guidePath } from "#lib/results/guide-paths";
import {
    barsVerdict,
    fillPrompt,
    promptPick,
    rank,
    select,
    TOPICS,
} from "#lib/results/guides";
import { parseResult, type Result } from "#lib/results/markdown";
import { ogCards } from "#lib/results/og";
import { sitemapPaths, sitemapXml } from "#lib/results/sitemap";

const root = join(import.meta.dir, "../..");
const results: Result[] = [
    ...new Bun.Glob("*.md").scanSync(join(root, "benchmarks")),
]
    .map((file) =>
        parseResult(
            readFileSync(join(root, "benchmarks", file), "utf8"),
            `benchmarks/${file}`,
        ),
    )
    .sort(
        (a, b) =>
            FRAMEWORKS.findIndex((f) => f.id === a.meta.framework) -
            FRAMEWORKS.findIndex((f) => f.id === b.meta.framework),
    );
const LANGS = ["en", "id"] as const;
const broken = /\{|undefined|NaN|Infinity/;

const words = (text: string) =>
    text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);

/** Three-word runs of a text: shared runs are shared phrasing, not just shared vocabulary. */
const shingles = (text: string) => {
    const w = words(text);
    return new Set(w.slice(2).map((_, i) => w.slice(i, i + 3).join(" ")));
};

describe("guides: pages and copy", () => {
    test("there are ten guides with unique slugs", () => {
        const slugs = TOPICS.map((t) => t.slug);
        expect(slugs.length).toBe(10);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
        expect(Object.keys(GUIDE_COPY).sort()).toEqual([...slugs].sort());
    });

    test("every guide has its copy in both languages, one section per panel and an anchor per related guide", () => {
        for (const topic of TOPICS) {
            for (const lang of LANGS) {
                const copy = GUIDE_COPY[topic.slug]?.[lang];
                expect(copy).toBeDefined();
                if (!copy) continue;
                expect(copy.sections.length).toBe(topic.panels.length);
                expect(copy.related.length).toBe(topic.related.length);
                expect(copy.steps.length).toBe(3);
                for (const s of copy.sections) {
                    expect(s.title.length).toBeGreaterThan(0);
                    expect(s.body.length).toBeGreaterThan(0);
                }
                if (topic.panels.some((p) => p.kind === "prompt"))
                    expect(copy.prompt?.length).toBeGreaterThan(0);
            }
        }
    });

    test("every guide has an FAQ of at least three questions", () => {
        for (const topic of TOPICS)
            for (const lang of LANGS) {
                const faq = GUIDE_COPY[topic.slug][lang].faq;
                expect(faq.length).toBeGreaterThanOrEqual(3);
                for (const x of faq) {
                    expect(x.q.trim().endsWith("?")).toBe(true);
                    expect(words(x.a).length).toBeGreaterThan(15);
                }
            }
    });

    test("every guide carries at least 300 words of body copy in each language", () => {
        for (const topic of TOPICS)
            for (const lang of LANGS) {
                const n = words(guideBody(GUIDE_COPY[topic.slug][lang])).length;
                expect(
                    n,
                    `${topic.slug} (${lang}): ${n} words`,
                ).toBeGreaterThanOrEqual(300);
            }
    });

    test("no two guides share more than 60% of their body phrasing", () => {
        for (const lang of LANGS) {
            const bodies = TOPICS.map((t) => ({
                set: shingles(guideBody(GUIDE_COPY[t.slug][lang])),
                slug: t.slug,
            }));
            for (const [i, a] of bodies.entries())
                for (const b of bodies.slice(i + 1)) {
                    const shared = [...a.set].filter((s) =>
                        b.set.has(s),
                    ).length;
                    const overlap = shared / Math.min(a.set.size, b.set.size);
                    expect(
                        overlap,
                        `${a.slug} / ${b.slug} (${lang}): ${Math.round(overlap * 100)}%`,
                    ).toBeLessThan(0.6);
                }
        }
    });

    test("titles, descriptions and headlines are unique across every guide and language", () => {
        const all = TOPICS.flatMap((t) =>
            LANGS.map((lang) => GUIDE_COPY[t.slug][lang]),
        );
        for (const key of ["title", "description"] as const) {
            const values = all.map((c) => c.meta[key]);
            expect(new Set(values).size).toBe(values.length);
        }
        const heads = all.map((c) => c.hero.title);
        expect(new Set(heads).size).toBe(heads.length);
        for (const c of all) {
            expect(c.meta.title.endsWith(" · Saitobench")).toBe(true);
            expect(c.meta.description.length).toBeLessThanOrEqual(170);
        }
    });

    test("each guide links three to five other guides and at least one head-to-head", () => {
        const slugs = new Set(TOPICS.map((t) => t.slug));
        for (const topic of TOPICS) {
            expect(topic.related.length).toBeGreaterThanOrEqual(3);
            expect(topic.related.length).toBeLessThanOrEqual(5);
            expect(new Set(topic.related).size).toBe(topic.related.length);
            for (const slug of topic.related) {
                expect(slugs.has(slug)).toBe(true);
                expect(slug).not.toBe(topic.slug);
            }
            expect(topic.pairs.length).toBeGreaterThan(0);
            for (const [a, b] of topic.pairs) {
                expect(frameworkOf(a)).toBeDefined();
                expect(frameworkOf(b)).toBeDefined();
                // Pair slugs are in suite order, as the head-to-head pages are.
                expect(FRAMEWORKS.findIndex((f) => f.id === a)).toBeLessThan(
                    FRAMEWORKS.findIndex((f) => f.id === b),
                );
            }
            for (const lang of LANGS) {
                const anchors = GUIDE_COPY[topic.slug][lang].related;
                expect(new Set(anchors).size).toBe(anchors.length);
            }
        }
    });

    test("copy keeps the house rules: no em dashes, no persona openings, kamu in Indonesian", () => {
        for (const topic of TOPICS)
            for (const lang of LANGS) {
                const text = guideBody(GUIDE_COPY[topic.slug][lang]);
                expect(text).not.toMatch(/[—–]/);
                expect(text).not.toMatch(/\bPicture\b|\bBayangkan\b/);
                if (lang === "id")
                    expect(text).not.toMatch(/\bkita\b|\banda\b/i);
            }
        for (const lang of LANGS) {
            expect(GUIDES_HUB[lang].intro.join(" ")).not.toMatch(/[—–]/);
        }
    });
});

describe("guides: numbers and verdicts from the results", () => {
    test("every guide writes its verdict from the committed results in both languages", () => {
        for (const topic of TOPICS)
            for (const lang of LANGS) {
                const take = topic.take({ lang, results });
                expect(take.length, topic.slug).toBeGreaterThan(0);
                for (const s of take) expect(s).not.toMatch(broken);
                const href = topic.primary({ lang, results });
                expect(href.startsWith("/")).toBe(true);
            }
    });

    test("every chart has rows and a verdict under it", () => {
        for (const topic of TOPICS)
            for (const panel of topic.panels) {
                if (panel.kind !== "bars") continue;
                const rows = rank(
                    select(results, panel.only, panel.except),
                    panel.metric,
                    panel.route,
                    panel.action,
                );
                expect(rows.length, topic.slug).toBeGreaterThan(1);
                for (const lang of LANGS) {
                    const v = barsVerdict(rows, panel.metric, lang);
                    expect(v.length).toBeGreaterThan(0);
                    for (const s of v) expect(s).not.toMatch(broken);
                }
            }
    });

    test("the vibe coding verdict follows the numbers: rerun a framework faster and it is named", () => {
        const topic = TOPICS.find(
            (t) => t.slug === "tech-stack-for-vibe-coding",
        );
        if (!topic) throw new Error("missing topic");
        const slowest = rank(results, "rps", "serialize").at(-1);
        if (!slowest) throw new Error("no results");
        const boosted = results.map((r) =>
            r === slowest.result
                ? {
                      ...r,
                      server: r.server.map((x) =>
                          x.route === "serialize"
                              ? { ...x, rps: x.rps * 1000 }
                              : x,
                      ),
                  }
                : r,
        );
        const [sentence] = topic.take({ lang: "en", results: boosted });
        expect(sentence?.startsWith(slowest.fw.name.split(" · ")[0])).toBe(
            true,
        );
    });

    test("Bun vs Node reads only the stacks that report Node or Bun", () => {
        const topic = TOPICS.find((t) => t.slug === "bun-vs-node");
        const panel = topic?.panels[0];
        if (panel?.kind !== "bars") throw new Error("bad panel");
        const ids = select(results, panel.only).map((r) => r.meta.framework);
        expect(ids).toContain("sveltekit-node");
        expect(ids).toContain("sveltekit-bun");
        expect(ids.some((id) => id.startsWith("laravel-"))).toBe(false);
    });

    test("the prompt names a measured framework with its version and runtime", () => {
        const pick = promptPick(results);
        expect(pick).not.toBeNull();
        if (!pick) return;
        const lines = fillPrompt(
            GUIDE_COPY["coding-assistant-stack-prompt"].en.prompt ?? [],
            pick.top,
        );
        expect(lines[0]).toContain(pick.top.result.meta.version);
        expect(lines[0]).toContain(pick.top.result.meta.runtime);
        for (const line of lines) expect(line).not.toMatch(broken);
    });
});

describe("guides: sitemap and cards", () => {
    test("the sitemap's slug list matches the topics", () => {
        expect(TOPICS.map((t) => t.slug)).toEqual([...GUIDE_SLUGS]);
    });
    test("the sitemap lists the hub and every guide in both languages with alternates", () => {
        const ids = results.map((r) => r.meta.framework);
        const measured = FRAMEWORKS.filter((f) => ids.includes(f.id));
        const paths = sitemapPaths(measured);
        expect(paths).toContain(GUIDES_PATH);
        for (const t of TOPICS) expect(paths).toContain(guidePath(t.slug));
        expect(new Set(paths).size).toBe(paths.length);

        const runs = Object.fromEntries(ids.map((id) => [id, "2026-01-01"]));
        const early = sitemapXml(runs);
        const later = sitemapXml({ ...runs, [ids[0] ?? ""]: "2099-01-01" });
        for (const t of TOPICS)
            for (const lang of LANGS) {
                const at = (l: string) =>
                    `https://azvya.dev${l === "en" ? "/en" : ""}/saitobench${guidePath(t.slug)}`;
                const loc = at(lang);
                const lastmod = (xml: string) =>
                    xml.match(
                        new RegExp(
                            `<loc>${loc}</loc>\\s*<lastmod>([\\d-]+)</lastmod>`,
                        ),
                    )?.[1];
                // Copy newer than every run: the copy date. A newer run: the run date.
                expect(lastmod(early)).toBe(GUIDES_UPDATED);
                expect(lastmod(later)).toBe("2099-01-01");
                expect(early).toContain(
                    `hreflang="${lang === "en" ? "id" : "en"}" href="${at(lang === "en" ? "id" : "en")}"`,
                );
            }
    });

    test("the hub and every guide have a social card in both languages", () => {
        for (const lang of LANGS) {
            const keys = ogCards(results, lang).map((c) => c.key);
            expect(keys).toContain("guides");
            for (const t of TOPICS) expect(keys).toContain(`guide-${t.slug}`);
        }
    });
});
