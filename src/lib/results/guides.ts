// Guides: ten landing pages, each answering one search a reader types before picking a stack ("best tech stack for
// vibe coding", "bun vs node", …), plus their hub at /guides/. Every chart, table and verdict on them is built here
// from the committed results, the same way story.ts writes the head-to-head pages, so a rerun rewrites the
// sentences along with the numbers. The hand-written copy around them lives in src/lib/i18n/guides.ts.

import {
    CONCURRENCY,
    type Framework,
    frameworkOf,
    plainName,
    ROUTES,
} from "#lib/bench/contract";
import { m } from "#lib/paraglide/messages.js";
import { headToHead, marginOf, pairOf } from "#lib/results/headtohead";
import type { Result, ServerRow } from "#lib/results/markdown";
import { formatters, storyOf } from "#lib/results/story";
import type { Lang } from "#lib/site";

/** What a chart ranks. Route-based measures read the row at the suite's concurrency. */
export type Metric =
    | "rps"
    | "p99"
    | "mem"
    | "peakMem"
    | "perCore"
    | "rpsPerMb"
    | "rpsGeo"
    | "client";

const HIGHER: Record<Metric, boolean> = {
    client: false,
    mem: false,
    p99: false,
    peakMem: false,
    perCore: true,
    rps: true,
    rpsGeo: true,
    rpsPerMb: true,
};

/**
 * Which frameworks a panel shows: framework ids, or a group by what the result says it runs on ("@node", "@bun",
 * "@php", "@go", "@rust") or by family ("@laravel"). Several entries add up. Leave it out for every measured one.
 */
export type Only = string[];

export type Panel =
    | {
          kind: "bars";
          metric: Metric;
          route?: string;
          /** For the client metric: one action instead of the total of four. */
          action?: string;
          only?: Only;
          /** Ids to leave out, or "@isr" for page-cache variants. */
          except?: string[];
      }
    | { kind: "table"; route: string; only?: Only }
    | { kind: "capacity"; route: string }
    | { kind: "client"; only?: Only }
    | { kind: "runs" }
    | { kind: "commands" }
    | { kind: "prompt" }
    | { kind: "pairs"; pairs: Pair[] };

export type Pair = readonly [string, string];

export interface Topic {
    slug: string;
    /** Katakana printed behind the hero, as on every other page. */
    kana: string;
    /** One panel per section of the copy, in order. */
    panels: Panel[];
    /** Head-to-head pages linked from the related block, as framework ids in suite order. */
    pairs: Pair[];
    /** Three to five other guides, linked with the anchor texts in the copy. */
    related: string[];
    /** The main button: a path inside saitobench, picked from the results when it depends on them. */
    primary: (c: Ctx) => string;
    /** The verdict at the top of the page, written from the results. */
    take: (c: Ctx) => string[];
}

const C = CONCURRENCY[0];
const isIsr = (id: string) => id.endsWith("-isr");

const rowOf = (r: Result, route: string): ServerRow | undefined =>
    r.server.find((x) => x.route === route && x.c === C);

/** The runtime a result reports, by its first word: "node", "bun", "php", "go", "rust". */
export const runtimeOf = (r: Result) =>
    (r.meta.runtime.trim().split(/[\s·(]/)[0] ?? "").toLowerCase();

/** One measure of one result, or null when the result has no such number. */
export function measureOf(
    r: Result,
    metric: Metric,
    route?: string,
    action?: string,
): number | null {
    const row = route ? rowOf(r, route) : undefined;
    switch (metric) {
        case "rps":
            return row ? row.rps : null;
        case "p99":
            return row ? row.p99 : null;
        case "mem":
            return row ? row.mem : null;
        case "perCore":
            return row && row.cpu > 0 ? row.rps / (row.cpu / 100) : null;
        case "rpsPerMb":
            return row && row.mem > 0 ? row.rps / row.mem : null;
        case "peakMem":
            return r.server.length
                ? Math.max(...r.server.map((x) => x.mem))
                : null;
        case "rpsGeo": {
            const rows = ROUTES.map((x) => rowOf(r, x.id));
            if (rows.some((x) => !x || x.rps <= 0)) return null;
            const logs = rows.map((x) => Math.log(x?.rps ?? 1));
            return Math.exp(logs.reduce((s, v) => s + v, 0) / logs.length);
        }
        case "client": {
            if (action)
                return r.client.find((x) => x.action === action)?.ms ?? null;
            return r.client.length
                ? r.client.reduce((s, x) => s + x.ms, 0)
                : null;
        }
    }
}

/** The results a panel shows, in suite order. */
export function select(
    results: readonly Result[],
    only?: Only,
    except: string[] = [],
): Result[] {
    const picked = (r: Result) => {
        if (!only?.length) return true;
        return only.some((key) => {
            if (!key.startsWith("@")) return key === r.meta.framework;
            const group = key.slice(1);
            if (group === "laravel")
                return r.meta.framework.startsWith("laravel-");
            return runtimeOf(r) === group;
        });
    };
    const dropped = (r: Result) =>
        except.some((key) =>
            key === "@isr" ? isIsr(r.meta.framework) : key === r.meta.framework,
        );
    return results.filter((r) => picked(r) && !dropped(r));
}

export interface Ranked {
    fw: Framework;
    value: number;
    result: Result;
}

/** Results ranked best first on one measure; results without the number are left out. */
export function rank(
    results: readonly Result[],
    metric: Metric,
    route?: string,
    action?: string,
): Ranked[] {
    const rows = results.flatMap((result) => {
        const fw = frameworkOf(result.meta.framework);
        const value = measureOf(result, metric, route, action);
        return fw && value !== null ? [{ fw, result, value }] : [];
    });
    return rows.sort((a, b) =>
        HIGHER[metric] ? b.value - a.value : a.value - b.value,
    );
}

/** Frameworks that finished every route they ran without a failed request. */
export const cleanRuns = (results: readonly Result[]) =>
    results.filter(
        (r) => r.server.length > 0 && r.server.every((x) => x.errors === 0),
    );

/** Everything a topic's verdicts and buttons need. */
export interface Ctx {
    results: Result[];
    lang: Lang;
}

type Fmt = ReturnType<typeof formatters>;

const nameOf = (r: Ranked | Result) =>
    plainName(
        "fw" in r
            ? r.fw
            : (frameworkOf(r.meta.framework) ?? { name: r.meta.name }),
    );

const listOf = (lang: Lang, items: string[]) =>
    new Intl.ListFormat(lang, { type: "conjunction" }).format(items);

/** Formats a measure for a sentence: "8,357 req/s", "143 MB", "215 ms". */
export function measureText(
    metric: Metric,
    v: number,
    f: Fmt,
    lang: Lang,
): string {
    const o = { locale: lang };
    switch (metric) {
        case "rps":
        case "rpsGeo":
            return `${f.whole(v)} ${m.guide_u_rps({}, o)}`;
        case "perCore":
            return `${f.whole(v)} ${m.guide_u_core({}, o)}`;
        case "rpsPerMb":
            return `${f.ms(v)} ${m.guide_u_permb({}, o)}`;
        case "mem":
        case "peakMem":
            return `${f.whole(v)} MB`;
        case "p99":
        case "client":
            return `${f.ms(v)} ms`;
    }
}

/** The sentence under a bar chart: who leads, by how much, and whether the top two are level. */
export function barsVerdict(
    rows: Ranked[],
    metric: Metric,
    lang: Lang,
): string[] {
    const top = rows[0];
    const bottom = rows.at(-1);
    if (!top || !bottom || rows.length < 2) return [];
    const o = { locale: lang };
    const f = formatters(lang);
    const higher = HIGHER[metric];
    const spread = higher
        ? bottom.value > 0
            ? top.value / bottom.value
            : Number.POSITIVE_INFINITY
        : top.value > 0
          ? bottom.value / top.value
          : Number.POSITIVE_INFINITY;
    if (marginOf(spread) === "tie")
        return [m.guide_v_tie({ n: String(rows.length) }, o)];
    const params = {
        bottom: nameOf(bottom),
        low: measureText(metric, bottom.value, f, lang),
        top: nameOf(top),
        v: measureText(metric, top.value, f, lang),
        x: f.factor(spread),
    };
    const out = [higher ? m.guide_v_high(params, o) : m.guide_v_low(params, o)];
    const second = rows[1];
    if (second && second !== bottom) {
        const gap = higher
            ? second.value > 0
                ? top.value / second.value
                : Number.POSITIVE_INFINITY
            : top.value > 0
              ? second.value / top.value
              : Number.POSITIVE_INFINITY;
        if (marginOf(gap) === "tie")
            out.push(m.guide_v_near({ second: nameOf(second) }, o));
    }
    return out;
}

/** The sentence under a route table: which stacks dropped requests there. */
export function errorsVerdict(
    results: readonly Result[],
    route: string,
    lang: Lang,
): string {
    const o = { locale: lang };
    const failed = results.filter((r) => (rowOf(r, route)?.errors ?? 0) > 0);
    return failed.length
        ? m.guide_v_errors({ list: listOf(lang, failed.map(nameOf)) }, o)
        : m.guide_v_clean({}, o);
}

/** The sentence under the capacity table: the most and the fewest requests a second and a minute. */
export function capacityVerdict(
    results: readonly Result[],
    route: string,
    lang: Lang,
): string[] {
    const ranked = rank(results, "rps", route);
    const top = ranked[0];
    const bottom = ranked.at(-1);
    if (!top || !bottom || top === bottom) return [];
    const f = formatters(lang);
    return [
        m.guide_v_capacity(
            {
                bottom: nameOf(bottom),
                low: f.whole(bottom.value),
                lowMin: f.whole(bottom.value * 60),
                perMin: f.whole(top.value * 60),
                top: nameOf(top),
                v: f.whole(top.value),
            },
            { locale: lang },
        ),
    ];
}

export interface ChartLabels {
    title: string;
    unit: string;
    /** Spoken after each value. */
    srUnit: string;
    better: "higher" | "lower";
    /** Whole numbers, or milliseconds and small ratios with one decimal. */
    format: "whole" | "ms";
}

/** Title, unit line and number style of a bar chart. */
export function chartLabels(
    metric: Metric,
    lang: Lang,
    action?: string,
): ChartLabels {
    const o = { locale: lang };
    const better = HIGHER[metric] ? "higher" : "lower";
    switch (metric) {
        case "rps":
            return {
                better,
                format: "whole",
                srUnit: "requests per second",
                title: m.chart_rps({}, o),
                unit: m.chart_rps_unit({}, o),
            };
        case "rpsGeo":
            return {
                better,
                format: "whole",
                srUnit: "requests per second",
                title: m.guide_chart_geo({}, o),
                unit: m.guide_chart_geo_unit({}, o),
            };
        case "p99":
            return {
                better,
                format: "ms",
                srUnit: "ms",
                title: m.guide_chart_p99({}, o),
                unit: m.guide_chart_p99_unit({}, o),
            };
        case "mem":
            return {
                better,
                format: "whole",
                srUnit: "MB",
                title: m.chart_mem({}, o),
                unit: m.chart_mem_unit({}, o),
            };
        case "peakMem":
            return {
                better,
                format: "whole",
                srUnit: "MB",
                title: m.guide_chart_peak({}, o),
                unit: m.guide_chart_peak_unit({}, o),
            };
        case "perCore":
            return {
                better,
                format: "whole",
                srUnit: "requests per second per core",
                title: m.guide_chart_percore({}, o),
                unit: m.guide_chart_percore_unit({}, o),
            };
        case "rpsPerMb":
            return {
                better,
                format: "ms",
                srUnit: "requests per second per MB",
                title: m.guide_chart_permb({}, o),
                unit: m.guide_chart_permb_unit({}, o),
            };
        case "client":
            return {
                better,
                format: "ms",
                srUnit: "ms",
                title: action
                    ? m.guide_chart_action(
                          { action: clientActionLabel(action, lang) },
                          o,
                      )
                    : m.chart_client({}, o),
                unit: m.chart_client_unit({}, o),
            };
    }
}

const CLIENT_LABEL: Record<string, (p: object, o: { locale: Lang }) => string> =
    {
        clear: m.client_clear,
        create: m.client_create,
        filter: m.client_filter,
        update: m.client_update,
    };

/** "Create 1,000 rows" for "create", in the page's language. */
export const clientActionLabel = (action: string, lang: Lang) =>
    CLIENT_LABEL[action]?.({}, { locale: lang }) ?? action;

/** The small data label beside a section heading: which route and load the panel reads. */
export function panelLabel(panel: Panel): string {
    const route = (id: string) =>
        `${ROUTES.find((r) => r.id === id)?.label ?? id} · c=${C}`;
    switch (panel.kind) {
        case "bars":
            if (panel.metric === "client") return "/client";
            if (panel.metric === "peakMem" || panel.metric === "rpsGeo")
                return `${ROUTES.map((r) => r.label).join(" + ")} · c=${C}`;
            return panel.route ? route(panel.route) : `c=${C}`;
        case "table":
        case "capacity":
            return route(panel.route);
        case "client":
            return "/client";
        case "runs":
            return "benchmarks/*.md";
        case "commands":
            return "bun run bench";
        case "prompt":
            return "prompt";
        case "pairs":
            return "vs";
    }
}

/** The sentence under the browser table: the smallest and the largest JavaScript download. */
export function jsVerdict(results: readonly Result[], lang: Lang): string[] {
    const withJs = results.filter((r) => r.jsKb !== null);
    if (withJs.length < 2) return [];
    const kb = withJs.map((r) => r.jsKb ?? 0);
    const min = Math.min(...kb);
    const max = Math.max(...kb);
    if (min === max) return [];
    const f = formatters(lang);
    const smallest = withJs.filter((r) => r.jsKb === min).map(nameOf);
    const largest = withJs.filter((r) => r.jsKb === max).map(nameOf);
    return [
        m.guide_v_js(
            {
                big: listOf(lang, largest),
                kb: f.ms(min),
                kbB: f.ms(max),
                small: listOf(lang, smallest),
            },
            { locale: lang },
        ),
    ];
}

/** The pick a first prompt names: most requests per MB on JSON, among the stacks that never dropped a request. */
export function promptPick(results: readonly Result[]) {
    const clean = cleanRuns(results);
    const pool = clean.length ? clean : [...results];
    const top = rank(pool, "rpsPerMb", "serialize")[0];
    return top ? { clean: clean.length > 0, top } : null;
}

/** "SvelteKit (Bun)" on "bun 1.4.5 · adapter-bun 1.0.3", filled into the prompt lines of the copy. */
export function fillPrompt(lines: string[], r: Ranked): string[] {
    const fill: Record<string, string> = {
        name: plainName(r.fw),
        runtime: r.result.meta.runtime,
        version: r.result.meta.version,
    };
    return lines.map((line) =>
        line.replace(/\{(\w+)\}/g, (all, key: string) => fill[key] ?? all),
    );
}

const resultOf = (results: readonly Result[], id: string) =>
    results.find((r) => r.meta.framework === id);

const benchmarksFor = (ids: string[]) =>
    ids.length ? `/benchmarks/?f=${ids.join(",")}` : "/benchmarks/";

/** The head-to-head page of two frameworks, or the benchmarks page when either result is missing. */
const pairOrBenchmarks = (results: readonly Result[], a: string, b: string) =>
    resultOf(results, a) && resultOf(results, b) && pairOf(`${a}-vs-${b}`)
        ? `/${a}-vs-${b}/`
        : "/benchmarks/";

export const TOPICS: Topic[] = [
    {
        kana: "バイブ",
        pairs: [
            ["sveltekit-node", "nextjs"],
            ["tanstack-start", "nextjs"],
            ["laravel-php", "nextjs"],
        ],
        panels: [
            { kind: "bars", metric: "rps", route: "serialize" },
            { kind: "bars", metric: "peakMem" },
            { kind: "bars", metric: "rpsPerMb", route: "serialize" },
            {
                kind: "pairs",
                pairs: [
                    ["sveltekit-node", "nextjs"],
                    ["tanstack-start", "sveltekit-node"],
                    ["sveltekit-node", "sveltekit-bun"],
                ],
            },
        ],
        primary: () => "/benchmarks/",
        related: [
            "coding-assistant-stack-prompt",
            "small-server-capacity",
            "fastest-web-framework",
            "framework-for-saas",
        ],
        slug: "tech-stack-for-vibe-coding",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const fast = rank(results, "rps", "serialize")[0];
            const lean = rank(results, "rpsPerMb", "serialize")[0];
            if (!fast || !lean) return [];
            const params = {
                fast: nameOf(fast),
                fastV: f.whole(fast.value),
                lean: nameOf(lean),
                leanV: f.ms(lean.value),
            };
            return [
                fast.fw.id === lean.fw.id
                    ? m.guide_take_vibe_same(params, o)
                    : m.guide_take_vibe(params, o),
            ];
        },
    },
    {
        kana: "サイソク",
        pairs: [
            ["laravel-rust", "sveltekit-bun"],
            ["vite-svelte", "sveltekit-node"],
            ["sveltekit-bun", "sveltekit-bun-isr"],
        ],
        panels: [
            { except: ["@isr"], kind: "bars", metric: "rpsGeo" },
            { kind: "bars", metric: "rps", route: "serialize" },
            { kind: "bars", metric: "rps", route: "ssr" },
            { kind: "bars", metric: "rps", route: "process" },
            { kind: "bars", metric: "p99", route: "serialize" },
        ],
        primary: () => "/benchmarks/",
        related: [
            "web-framework-benchmark",
            "bun-vs-node",
            "fastest-frontend-framework",
            "tech-stack-for-vibe-coding",
        ],
        slug: "fastest-web-framework",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const fresh = select(results, [], ["@isr"]);
            const geo = rank(fresh, "rpsGeo");
            const top = geo[0];
            const bottom = geo.at(-1);
            const out: string[] = [];
            if (top && bottom && top !== bottom)
                out.push(
                    m.guide_take_fast(
                        {
                            bottom: nameOf(bottom),
                            top: nameOf(top),
                            v: f.whole(top.value),
                            x: f.factor(top.value / bottom.value),
                        },
                        o,
                    ),
                );
            const s = rank(results, "rps", "serialize")[0];
            const r = rank(fresh, "rps", "ssr")[0];
            const p = rank(results, "rps", "process")[0];
            if (s && r && p)
                out.push(
                    s.fw === r.fw && r.fw === p.fw
                        ? m.guide_take_fast_routes_same({ name: nameOf(s) }, o)
                        : m.guide_take_fast_routes(
                              { p: nameOf(p), r: nameOf(r), s: nameOf(s) },
                              o,
                          ),
                );
            return out;
        },
    },
    {
        kana: "サース",
        pairs: [
            ["laravel-php", "nextjs"],
            ["laravel-php", "sveltekit-node"],
            ["tanstack-start", "nextjs"],
        ],
        panels: [
            { kind: "bars", metric: "rps", route: "serialize" },
            { kind: "table", route: "process" },
            { kind: "bars", metric: "peakMem" },
            { except: ["@isr"], kind: "bars", metric: "p99", route: "ssr" },
        ],
        primary: () => "/benchmarks/?route=process",
        related: [
            "framework-for-web-apps",
            "laravel-vs-node",
            "small-server-capacity",
            "tech-stack-for-vibe-coding",
        ],
        slug: "framework-for-saas",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const clean = cleanRuns(results);
            const top = rank(clean, "rps", "process")[0];
            if (!clean.length || !top) return [m.guide_take_saas_none({}, o)];
            return [
                m.guide_take_saas(
                    {
                        list: listOf(lang, clean.map(nameOf)),
                        n: String(clean.length),
                        top: nameOf(top),
                        total: String(results.length),
                        v: f.whole(top.value),
                    },
                    o,
                ),
            ];
        },
    },
    {
        kana: "ランタイム",
        pairs: [
            ["sveltekit-node", "sveltekit-bun"],
            ["sveltekit-bun", "sveltekit-bun-isr"],
            ["sveltekit-node", "sveltekit-bun-isr"],
        ],
        panels: [
            {
                kind: "bars",
                metric: "rps",
                only: ["@node", "@bun"],
                route: "serialize",
            },
            { kind: "bars", metric: "peakMem", only: ["@node", "@bun"] },
            {
                kind: "bars",
                metric: "perCore",
                only: ["@node", "@bun"],
                route: "serialize",
            },
            {
                kind: "pairs",
                pairs: [
                    ["sveltekit-node", "sveltekit-bun"],
                    ["sveltekit-bun", "sveltekit-bun-isr"],
                    ["vite-svelte", "sveltekit-bun"],
                ],
            },
        ],
        primary: ({ results }) =>
            pairOrBenchmarks(results, "sveltekit-node", "sveltekit-bun"),
        related: [
            "fastest-web-framework",
            "small-server-capacity",
            "framework-for-web-apps",
        ],
        slug: "bun-vs-node",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const node = resultOf(results, "sveltekit-node");
            const bun = resultOf(results, "sveltekit-bun");
            const fa = frameworkOf("sveltekit-node");
            const fb = frameworkOf("sveltekit-bun");
            if (!node || !bun || !fa || !fb) return [];
            const story = storyOf(headToHead(fa, fb, node, bun), lang);
            const out = [story.lede];
            const rpsNode = measureOf(node, "rps", "serialize");
            const rpsBun = measureOf(bun, "rps", "serialize");
            const memNode = measureOf(node, "peakMem");
            const memBun = measureOf(bun, "peakMem");
            if (
                rpsNode !== null &&
                rpsBun !== null &&
                memNode !== null &&
                memBun !== null
            )
                out.push(
                    m.guide_take_bun(
                        {
                            bun: f.whole(rpsBun),
                            memBun: f.whole(memBun),
                            memNode: f.whole(memNode),
                            node: f.whole(rpsNode),
                        },
                        o,
                    ),
                );
            return out;
        },
    },
    {
        kana: "キャパ",
        pairs: [
            ["laravel-php", "laravel-go"],
            ["sveltekit-node", "sveltekit-bun"],
            ["tanstack-start", "nextjs"],
        ],
        panels: [
            { kind: "capacity", route: "ssr" },
            { kind: "bars", metric: "peakMem" },
            { kind: "bars", metric: "perCore", route: "serialize" },
            { kind: "table", route: "serialize" },
        ],
        primary: () => "/benchmarks/?route=ssr",
        related: [
            "tech-stack-for-vibe-coding",
            "bun-vs-node",
            "framework-for-saas",
            "laravel-vs-node",
        ],
        slug: "small-server-capacity",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const ssr = rank(select(results, [], ["@isr"]), "rps", "ssr");
            const top = ssr[0];
            const bottom = ssr.at(-1);
            const out: string[] = [];
            if (top && bottom && top !== bottom)
                out.push(
                    m.guide_take_small(
                        {
                            bottom: nameOf(bottom),
                            low: f.whole(bottom.value),
                            perMin: f.whole(top.value * 60),
                            top: nameOf(top),
                            v: f.whole(top.value),
                        },
                        o,
                    ),
                );
            const failed = results.filter((r) =>
                r.server.some((x) => x.errors > 0),
            );
            out.push(
                failed.length
                    ? m.guide_take_small_errors(
                          { list: listOf(lang, failed.map(nameOf)) },
                          o,
                      )
                    : m.guide_take_small_clean({}, o),
            );
            return out;
        },
    },
    {
        kana: "ララベル",
        pairs: [
            ["laravel-php", "nextjs"],
            ["laravel-php", "sveltekit-node"],
            ["laravel-php", "tanstack-start"],
            ["laravel-php", "laravel-rust"],
            ["laravel-php", "laravel-go"],
        ],
        panels: [
            {
                kind: "bars",
                metric: "rps",
                only: ["laravel-php", "@node"],
                route: "serialize",
            },
            {
                kind: "bars",
                metric: "rps",
                only: ["laravel-php", "@node"],
                route: "ssr",
            },
            {
                kind: "bars",
                metric: "rps",
                only: ["@laravel"],
                route: "serialize",
            },
            {
                kind: "bars",
                metric: "peakMem",
                only: ["@laravel", "@node"],
            },
        ],
        primary: ({ results }) =>
            benchmarksFor(
                select(results, ["@laravel", "@node"]).map(
                    (r) => r.meta.framework,
                ),
            ),
        related: [
            "framework-for-saas",
            "framework-for-web-apps",
            "bun-vs-node",
            "fastest-web-framework",
        ],
        slug: "laravel-vs-node",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const php = resultOf(results, "laravel-php");
            const nodes = rank(select(results, ["@node"]), "rps", "serialize");
            const high = nodes[0];
            const low = nodes.at(-1);
            const out: string[] = [];
            const phpV = php ? measureOf(php, "rps", "serialize") : null;
            if (phpV !== null && high && low && high !== low)
                out.push(
                    m.guide_take_laravel(
                        {
                            high: nameOf(high),
                            highV: f.whole(high.value),
                            low: nameOf(low),
                            lowV: f.whole(low.value),
                            php: f.whole(phpV),
                        },
                        o,
                    ),
                );
            const rust = resultOf(results, "laravel-rust");
            const go = resultOf(results, "laravel-go");
            const rustV = rust ? measureOf(rust, "rps", "serialize") : null;
            const goV = go ? measureOf(go, "rps", "serialize") : null;
            if (rustV !== null && goV !== null)
                out.push(
                    m.guide_take_laravel_ports(
                        { go: f.whole(goV), rust: f.whole(rustV) },
                        o,
                    ),
                );
            return out;
        },
    },
    {
        kana: "ウェブアプリ",
        pairs: [
            ["sveltekit-node", "nextjs"],
            ["tanstack-start", "nextjs"],
            ["tanstack-start", "sveltekit-node"],
            ["laravel-php", "nextjs"],
        ],
        panels: [
            { except: ["@isr"], kind: "bars", metric: "rps", route: "ssr" },
            { kind: "table", route: "ssr" },
            { kind: "bars", metric: "client" },
            { kind: "bars", metric: "rps", route: "process" },
        ],
        primary: () => "/benchmarks/?route=ssr",
        related: [
            "framework-for-saas",
            "fastest-frontend-framework",
            "laravel-vs-node",
            "tech-stack-for-vibe-coding",
        ],
        slug: "framework-for-web-apps",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const ssr = rank(select(results, [], ["@isr"]), "rps", "ssr")[0];
            const light = rank(results, "client")[0];
            if (!ssr || !light) return [];
            return [
                m.guide_take_webapp(
                    {
                        client: nameOf(light),
                        ms: f.ms(light.value),
                        ssr: nameOf(ssr),
                        ssrV: f.whole(ssr.value),
                    },
                    o,
                ),
            ];
        },
    },
    {
        kana: "フロント",
        pairs: [
            ["tanstack-start", "nextjs"],
            ["vite-svelte", "sveltekit-node"],
            ["sveltekit-node", "nextjs"],
        ],
        panels: [
            { kind: "bars", metric: "client" },
            { kind: "client" },
            { action: "create", kind: "bars", metric: "client" },
            { action: "update", kind: "bars", metric: "client" },
        ],
        primary: () => "/benchmarks/",
        related: [
            "framework-for-web-apps",
            "fastest-web-framework",
            "tech-stack-for-vibe-coding",
        ],
        slug: "fastest-frontend-framework",
        take: ({ results, lang }) => {
            const o = { locale: lang };
            const f = formatters(lang);
            const ranked = rank(results, "client");
            const light = ranked[0];
            const heavy = ranked.at(-1);
            const out: string[] = [];
            if (light && heavy && light !== heavy)
                out.push(
                    m.guide_take_front(
                        {
                            heavy: nameOf(heavy),
                            light: nameOf(light),
                            ms: f.ms(light.value),
                            msH: f.ms(heavy.value),
                        },
                        o,
                    ),
                );
            return [...out, ...jsVerdict(results, lang)];
        },
    },
    {
        kana: "ソクテイ",
        pairs: [
            ["sveltekit-node", "nextjs"],
            ["laravel-php", "laravel-go"],
        ],
        panels: [
            { kind: "runs" },
            { kind: "commands" },
            { kind: "bars", metric: "rps", route: "ssr" },
        ],
        primary: () => "/benchmarks/",
        related: [
            "fastest-web-framework",
            "tech-stack-for-vibe-coding",
            "coding-assistant-stack-prompt",
            "small-server-capacity",
        ],
        slug: "web-framework-benchmark",
        take: ({ results, lang }) => {
            const dates = results.map((r) => r.meta.date).sort();
            const first = dates[0];
            const last = dates.at(-1);
            const latest = results.find((r) => r.meta.date === last);
            if (!first || !last || !latest) return [];
            const day = new Intl.DateTimeFormat(
                lang === "id" ? "id-ID" : "en-US",
                { dateStyle: "long" },
            );
            const from = day.format(new Date(first));
            const to = day.format(new Date(last));
            const params = {
                first: from,
                host: latest.meta.host,
                last: to,
                n: String(results.length),
            };
            return [
                from === to
                    ? m.guide_take_bench_one(params, { locale: lang })
                    : m.guide_take_bench(params, { locale: lang }),
            ];
        },
    },
    {
        kana: "プロンプト",
        pairs: [
            ["sveltekit-node", "nextjs"],
            ["tanstack-start", "nextjs"],
            ["laravel-php", "nextjs"],
        ],
        panels: [
            { kind: "prompt" },
            { kind: "bars", metric: "rpsPerMb", route: "serialize" },
            { kind: "table", route: "serialize" },
            {
                kind: "pairs",
                pairs: [
                    ["sveltekit-node", "nextjs"],
                    ["sveltekit-node", "sveltekit-bun"],
                    ["laravel-php", "nextjs"],
                ],
            },
        ],
        primary: ({ results }) => {
            const pick = promptPick(results);
            return pick ? benchmarksFor([pick.top.fw.id]) : "/benchmarks/";
        },
        related: [
            "tech-stack-for-vibe-coding",
            "framework-for-saas",
            "web-framework-benchmark",
            "fastest-web-framework",
        ],
        slug: "coding-assistant-stack-prompt",
        take: ({ results, lang }) => {
            const pick = promptPick(results);
            if (!pick) return [];
            const params = { name: nameOf(pick.top) };
            return [
                pick.clean
                    ? m.guide_take_prompt(params, { locale: lang })
                    : m.guide_take_prompt_all(params, { locale: lang }),
            ];
        },
    },
];

export const topicOf = (slug: string) => TOPICS.find((t) => t.slug === slug);
