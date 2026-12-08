// Turns a head-to-head into the words on its page. The sentences live in messages/{locale}.json (Paraglide);
// this file only picks which sentence fits the numbers and fills it in.

import { plainName } from "#lib/bench/contract";
import { m } from "#lib/paraglide/messages.js";
import type { Duel, HeadToHead, Margin, Side } from "#lib/results/headtohead";
import type { Lang } from "#lib/site";

export interface RouteStory {
    route: string;
    heading: string;
    paragraphs: string[];
}

export interface Story {
    a: string;
    b: string;
    title: string;
    badge: string;
    lede: string;
    description: string;
    routes: RouteStory[];
    client: string[];
    pick: string[];
}

type Params = Record<string, string>;
type Msg = (params: Params, options: { locale: Lang }) => string;

/**
 * A message picked from a table at runtime. The variants of one sentence take different placeholders and the
 * caller passes every placeholder any variant needs, so table entries are typed as taking any of them.
 */
const loose = <P>(message: (params: P, options: { locale: Lang }) => string) =>
    message as unknown as Msg;

/** Number formatting for the page's language. */
export function formatters(lang: Lang) {
    const tag = lang === "id" ? "id-ID" : "en-US";
    const whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
    const one = new Intl.NumberFormat(tag, {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
    });
    return {
        /** "2.4" for a ratio; very large gaps print without decimals. */
        factor: (r: number) =>
            Number.isFinite(r)
                ? r >= 10
                    ? whole.format(r)
                    : one.format(r)
                : "∞",
        ms: (v: number) =>
            v === 0 ? "0" : v < 10 ? one.format(v) : whole.format(v),
        pct: (r: number) => `${whole.format(Math.max(0, (r - 1) * 100))}%`,
        whole: (v: number) => whole.format(v),
    };
}

const ROUTE_HEADING: Record<string, Msg> = {
    process: loose(m.h2h_route_process),
    serialize: loose(m.h2h_route_serialize),
    ssr: loose(m.h2h_route_ssr),
};

const LEDE: Record<Margin, Msg> = {
    clear: loose(m.h2h_lede_clear),
    edge: loose(m.h2h_lede_edge),
    rout: loose(m.h2h_lede_rout),
    tie: loose(m.h2h_lede_tie),
    wide: loose(m.h2h_lede_wide),
};

const BADGE: Record<Margin, Msg> = {
    clear: loose(m.h2h_badge_clear),
    edge: loose(m.h2h_badge_edge),
    rout: loose(m.h2h_badge_rout),
    tie: loose(m.h2h_badge_tie),
    wide: loose(m.h2h_badge_wide),
};

const RPS: Record<Margin, Msg> = {
    clear: loose(m.h2h_rps_clear),
    edge: loose(m.h2h_rps_edge),
    rout: loose(m.h2h_rps_rout),
    tie: loose(m.h2h_rps_tie),
    wide: loose(m.h2h_rps_wide),
};

const MEASURE: Record<string, Msg> = {
    client: loose(m.h2h_m_client),
    js: loose(m.h2h_m_js),
    mem: loose(m.h2h_m_mem),
    "p99:process": loose(m.h2h_m_p99_process),
    "p99:serialize": loose(m.h2h_m_p99_serialize),
    "p99:ssr": loose(m.h2h_m_p99_ssr),
    "rps:process": loose(m.h2h_m_rps_process),
    "rps:serialize": loose(m.h2h_m_rps_serialize),
    "rps:ssr": loose(m.h2h_m_rps_ssr),
};

const other = (s: Side): Side => (s === "a" ? "b" : "a");

/** The words for one head-to-head page. */
export function storyOf(h: HeadToHead, lang: Lang): Story {
    const o = { locale: lang };
    const f = formatters(lang);
    const names: Record<Side, string> = {
        a: plainName(h.a),
        b: plainName(h.b),
    };
    const pair = { a: names.a, b: names.b };

    // Overall verdict.
    const { margin, ratio, winner, wins } = h.overall;
    const sides = winner
        ? { loser: names[other(winner)], winner: names[winner] }
        : { loser: names.b, winner: names.a };
    const lede = LEDE[margin](
        { ...pair, ...sides, pct: f.pct(ratio), x: f.factor(ratio) },
        o,
    );
    const badge = BADGE[margin](sides, o);

    // One story per route.
    const routes = h.routes.map((r): RouteStory => {
        const paragraphs: string[] = [];
        const rps = r.rps;
        const w: Side = rps.better ?? "a";
        const l = other(w);
        paragraphs.push(
            RPS[rps.margin](
                {
                    ...pair,
                    loser: names[l],
                    pct: f.pct(rps.ratio),
                    rpsA: f.whole(rps.a),
                    rpsB: f.whole(rps.b),
                    rpsL: f.whole(rps[l]),
                    rpsW: f.whole(rps[w]),
                    winner: names[w],
                    x: f.factor(rps.ratio),
                },
                o,
            ),
        );

        let latency: string = m.h2h_latency(
            {
                ...pair,
                p50A: f.ms(r.p50.a),
                p50B: f.ms(r.p50.b),
                p99A: f.ms(r.p99.a),
                p99B: f.ms(r.p99.b),
            },
            o,
        );
        if (r.p99.better && r.p99.ratio >= 1.25) {
            latency += ` ${m.h2h_latency_tail({ winner: names[r.p99.better], x: f.factor(r.p99.ratio) }, o)}`;
        }
        paragraphs.push(latency);

        paragraphs.push(
            `${m.h2h_resources(
                {
                    ...pair,
                    cpuA: f.whole(r.cpu.a),
                    cpuB: f.whole(r.cpu.b),
                    memA: f.whole(r.mem.a),
                    memB: f.whole(r.mem.b),
                },
                o,
            )} ${m.h2h_percore(
                {
                    ...pair,
                    pcA: f.whole(r.perCore.a),
                    pcB: f.whole(r.perCore.b),
                },
                o,
            )}`,
        );

        const { errors } = r;
        if (errors.a > 0 && errors.b > 0) {
            paragraphs.push(
                m.h2h_errors_both(
                    { ...pair, nA: f.whole(errors.a), nB: f.whole(errors.b) },
                    o,
                ),
            );
        } else if (errors.a > 0 || errors.b > 0) {
            const side: Side = errors.a > 0 ? "a" : "b";
            paragraphs.push(
                m.h2h_errors_one(
                    { n: f.whole(errors[side]), name: names[side] },
                    o,
                ),
            );
        }

        return {
            heading: ROUTE_HEADING[r.route]?.({}, o) ?? r.route,
            paragraphs,
            route: r.route,
        };
    });

    // The browser.
    const client: string[] = [];
    if (h.client) {
        const c: Duel = h.client;
        if (c.better) {
            const l = other(c.better);
            client.push(
                m.h2h_client_lead(
                    {
                        loser: names[l],
                        msL: f.ms(c[l]),
                        msW: f.ms(c[c.better]),
                        winner: names[c.better],
                    },
                    o,
                ),
            );
        } else {
            client.push(
                m.h2h_client_tie(
                    { ...pair, msA: f.ms(c.a), msB: f.ms(c.b) },
                    o,
                ),
            );
        }
        if (h.js)
            client.push(
                m.h2h_js({ ...pair, jsA: f.ms(h.js.a), jsB: f.ms(h.js.b) }, o),
            );
    } else {
        client.push(m.h2h_client_none({}, o));
    }

    // Which one to pick.
    const pick: string[] = [];
    if (!winner) {
        pick.push(m.h2h_pick_tie({}, o));
        pick.push(m.h2h_pick_prompt_tie({}, o));
    } else {
        pick.push(m.h2h_pick_lead({ winner: names[winner] }, o));
        const loserWins = wins[other(winner)]
            .map((name) => MEASURE[name]?.({}, o))
            .filter((x): x is string => Boolean(x));
        pick.push(
            loserWins.length
                ? m.h2h_pick_but(
                      {
                          list: new Intl.ListFormat(lang, {
                              type: "conjunction",
                          }).format(loserWins),
                          loser: names[other(winner)],
                      },
                      o,
                  )
                : m.h2h_pick_sweep({ winner: names[winner] }, o),
        );
        pick.push(m.h2h_pick_prompt({ winner: names[winner] }, o));
    }
    pick.push(m.h2h_caveat({}, o));

    const title = `${m.h2h_title(pair, o)} ${m.h2h_title_suffix({}, o)}`;
    return {
        ...pair,
        badge,
        client,
        description: m.h2h_meta({ ...pair, verdict: `${badge}.` }, o),
        lede,
        pick,
        routes,
        title,
    };
}
