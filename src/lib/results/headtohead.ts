// Head-to-head pages: one per pair of frameworks, built from their result files at build time.
// Everything the verdict says comes from here, so the same numbers always give the same story.

import {
    CONCURRENCY,
    FRAMEWORKS,
    type Framework,
    ROUTES,
} from "#lib/bench/contract.js";
import type { Result, ServerRow } from "#lib/results/markdown.js";

/**
 * How far apart two numbers are, from the better one's side (ratio ≥ 1):
 * tie under 5%, edge under 25%, clear under 2×, wide under 5×, rout from 5×.
 */
export type Margin = "tie" | "edge" | "clear" | "wide" | "rout";

export function marginOf(ratio: number): Margin {
    if (ratio < 1.05) return "tie";
    if (ratio < 1.25) return "edge";
    if (ratio < 2) return "clear";
    if (ratio < 5) return "wide";
    return "rout";
}

export type Side = "a" | "b";

export interface Duel {
    a: number;
    b: number;
    /** Which side did better, or null on a tie. */
    better: Side | null;
    /** Better over worse, always ≥ 1. Infinity when the worse side scored zero. */
    ratio: number;
    margin: Margin;
}

/** Compares two values; `higher` says whether a bigger number is better. */
export function duel(a: number, b: number, higher: boolean): Duel {
    if (a === b) return { a, b, better: null, margin: "tie", ratio: 1 };
    const aBetter = higher ? a > b : a < b;
    const best = aBetter ? a : b;
    const worst = aBetter ? b : a;
    const ratio = higher
        ? worst === 0
            ? Number.POSITIVE_INFINITY
            : best / worst
        : best === 0
          ? Number.POSITIVE_INFINITY
          : worst / best;
    const margin = marginOf(ratio);
    return {
        a,
        b,
        better: margin === "tie" ? null : aBetter ? "a" : "b",
        margin,
        ratio,
    };
}

export interface RouteDuel {
    route: string;
    rps: Duel;
    p50: Duel;
    p99: Duel;
    cpu: Duel;
    mem: Duel;
    /** Requests that failed (connection errors, non-2xx), per side. */
    errors: { a: number; b: number };
    /** Requests a second per busy core (cpu 100 = one core), higher is leaner. */
    perCore: Duel;
}

export interface HeadToHead {
    a: Framework;
    b: Framework;
    slug: string;
    routes: RouteDuel[];
    /** Total median ms of the four browser actions, when both apps have a client result. */
    client: Duel | null;
    /** JavaScript the /client page downloads, KB compressed. */
    js: Duel | null;
    /** Peak memory over every route. */
    mem: Duel;
    overall: {
        winner: Side | null;
        /** Better side's overall advantage as a factor (geometric mean over the weighted measures). */
        ratio: number;
        margin: Margin;
        /** Measures each side won, by name: rps:<route>, p99:<route>, mem, client, js. */
        wins: Record<Side, string[]>;
    };
}

/** Where a head-to-head page lives inside saitobench: right under it, /<lang>/saitobench/<a>-vs-<b>/. */
export function pairPath(a: Framework, b: Framework): string {
    return `/${pairSlug(a, b)}/`;
}

/** URL segment of a pair: the two ids in suite order, "sveltekit-node-vs-nextjs". */
export function pairSlug(a: Framework, b: Framework): string {
    return `${a.id}-vs-${b.id}`;
}

/** Every pair of the given frameworks, in suite order. */
export function pairsOf(
    frameworks: readonly Framework[] = FRAMEWORKS,
): [Framework, Framework][] {
    const ordered = FRAMEWORKS.filter((f) => frameworks.includes(f));
    return ordered.flatMap((a, i) =>
        ordered.slice(i + 1).map((b) => [a, b] as [Framework, Framework]),
    );
}

/**
 * The newest head-to-heads among measured results: a pair is as new as the later of its two runs, ties keep suite
 * order. The benchmarks page lists these; every other pair is linked from the related list on each head-to-head.
 */
export function latestPairs(
    results: readonly Result[],
    n = 6,
): [Framework, Framework][] {
    const dateOf = new Map(
        results.map((r) => [r.meta.framework, Date.parse(r.meta.date) || 0]),
    );
    const measured = FRAMEWORKS.filter((f) => dateOf.has(f.id));
    const when = ([a, b]: [Framework, Framework]) =>
        Math.max(dateOf.get(a.id) ?? 0, dateOf.get(b.id) ?? 0);
    return pairsOf(measured)
        .map((pair, i) => ({ i, pair, t: when(pair) }))
        .sort((x, y) => y.t - x.t || x.i - y.i)
        .slice(0, n)
        .map((x) => x.pair);
}

/** The pair a slug names, or undefined. */
export function pairOf(slug: string): [Framework, Framework] | undefined {
    return pairsOf().find(([a, b]) => pairSlug(a, b) === slug);
}

const rowOf = (r: Result, route: string): ServerRow | undefined =>
    r.server.find((x) => x.route === route && x.c === CONCURRENCY[0]);

const perCore = (row: ServerRow) =>
    row.cpu > 0 ? row.rps / (row.cpu / 100) : 0;

/** Weights of each measure in the overall verdict. Throughput leads; latency, memory and the browser follow. */
const WEIGHTS = { client: 1, js: 0.5, mem: 1, p99: 1, rps: 2 } as const;

/** Builds the head-to-head of two results. Routes either side hasn't run are left out. */
export function headToHead(
    a: Framework,
    b: Framework,
    ra: Result,
    rb: Result,
): HeadToHead {
    const routes: RouteDuel[] = ROUTES.flatMap((route) => {
        const x = rowOf(ra, route.id);
        const y = rowOf(rb, route.id);
        if (!x || !y) return [];
        return [
            {
                cpu: duel(x.cpu, y.cpu, false),
                errors: { a: x.errors, b: y.errors },
                mem: duel(x.mem, y.mem, false),
                p50: duel(x.p50, y.p50, false),
                p99: duel(x.p99, y.p99, false),
                perCore: duel(perCore(x), perCore(y), true),
                route: route.id,
                rps: duel(x.rps, y.rps, true),
            },
        ];
    });

    const total = (r: Result) => r.client.reduce((s, x) => s + x.ms, 0);
    const client =
        ra.client.length && rb.client.length
            ? duel(total(ra), total(rb), false)
            : null;
    const js =
        ra.jsKb !== null && rb.jsKb !== null
            ? duel(ra.jsKb, rb.jsKb, false)
            : null;
    const peak = (r: Result) => Math.max(0, ...r.server.map((x) => x.mem));
    const mem = duel(peak(ra), peak(rb), false);

    // Signed log2 advantage per measure (positive: a is better), capped at 2^6 so one collapsed route
    // can't decide the whole page on its own.
    const measures: [string, number, Duel][] = [
        ...routes.flatMap((r): [string, number, Duel][] => [
            [`rps:${r.route}`, WEIGHTS.rps, r.rps],
            [`p99:${r.route}`, WEIGHTS.p99, r.p99],
        ]),
        ["mem", WEIGHTS.mem, mem],
        ...(client
            ? [["client", WEIGHTS.client, client] as [string, number, Duel]]
            : []),
        ...(js ? [["js", WEIGHTS.js, js] as [string, number, Duel]] : []),
    ];
    const wins: Record<Side, string[]> = { a: [], b: [] };
    let sum = 0;
    let weight = 0;
    for (const [name, w, d] of measures) {
        if (d.better) wins[d.better].push(name);
        const log = Math.min(6, Math.log2(d.ratio));
        sum += w * (d.better === "a" ? log : d.better === "b" ? -log : 0);
        weight += w;
    }
    const mean = weight ? sum / weight : 0;
    const ratio = 2 ** Math.abs(mean);
    const margin = marginOf(ratio);

    return {
        a,
        b,
        client,
        js,
        mem,
        overall: {
            margin,
            ratio,
            winner: margin === "tie" ? null : mean > 0 ? "a" : "b",
            wins,
        },
        routes,
        slug: pairSlug(a, b),
    };
}
