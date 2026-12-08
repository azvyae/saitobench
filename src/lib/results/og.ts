// Social preview cards (Open Graph and Twitter): one 1200×630 image per page and language, drawn by
// `bun run og` into static/saitobench/og/<lang>/<key>.png. The text on each card comes from here, so
// the card and the page always say the same thing.

import { FRAMEWORKS } from "#lib/bench/contract";
import { GUIDE_COPY, GUIDES_HUB } from "#lib/i18n/guides";
import { HOME } from "#lib/i18n/home";
import { PRIVACY } from "#lib/i18n/privacy";
import { m } from "#lib/paraglide/messages.js";
import { TOPICS } from "#lib/results/guides";
import { headToHead, pairSlug, pairsOf } from "#lib/results/headtohead";
import type { Result } from "#lib/results/markdown";
import { storyOf } from "#lib/results/story";
import { BASE, type Lang, ORIGIN } from "#lib/site";

export const OG_SIZE = { height: 630, width: 1200 } as const;

export interface OgCard {
    /** File name without extension: "home", "benchmarks", "privacy", "guides", "guide-<slug>" or a pair slug. */
    key: string;
    kicker: string;
    title: string;
    /** One line under the title: the verdict on a head-to-head, the promise elsewhere. */
    line: string;
    /** Text for the image's alt attribute. */
    alt: string;
}

/** Absolute URL of a card's image. */
export const ogImageUrl = (lang: Lang, key: string) =>
    `${ORIGIN}${BASE}/og/${lang}/${key}.png`;

/** Every card of the site in one language, from the committed results. */
export function ogCards(results: Result[], lang: Lang): OgCard[] {
    const o = { locale: lang };
    const byId = new Map(results.map((r) => [r.meta.framework, r]));
    const measured = FRAMEWORKS.filter((f) => byId.has(f.id));
    const list = m.og_line({ n: String(measured.length) }, o);
    const home = HOME[lang].hero.title;
    const benchmarks = m.compare_title({}, o);
    const cards: OgCard[] = [
        {
            alt: `saitobench: ${home}`,
            key: "home",
            kicker: "saitobench",
            line: list,
            title: home,
        },
        {
            alt: `saitobench: ${benchmarks}`,
            key: "benchmarks",
            kicker: "saitobench",
            line: list,
            title: benchmarks,
        },
        {
            alt: `saitobench: ${PRIVACY[lang].title}`,
            key: "privacy",
            kicker: "saitobench",
            line: PRIVACY[lang].cardLine,
            title: PRIVACY[lang].title,
        },
        {
            alt: `saitobench: ${GUIDES_HUB[lang].card.title}`,
            key: "guides",
            kicker: "saitobench",
            line: GUIDES_HUB[lang].card.line,
            title: GUIDES_HUB[lang].card.title,
        },
        ...TOPICS.map((t) => {
            const card = GUIDE_COPY[t.slug][lang].card;
            return {
                alt: `saitobench: ${card.title}`,
                key: `guide-${t.slug}`,
                kicker: `saitobench · ${m.guide_kicker({}, o)}`,
                line: card.line,
                title: card.title,
            };
        }),
    ];
    for (const [a, b] of pairsOf(measured)) {
        const ra = byId.get(a.id);
        const rb = byId.get(b.id);
        if (!ra || !rb) continue;
        const story = storyOf(headToHead(a, b, ra, rb), lang);
        const title = m.h2h_title({ a: story.a, b: story.b }, o);
        cards.push({
            alt: `${title}: ${story.badge}`,
            key: pairSlug(a, b),
            kicker: `saitobench · ${m.h2h_kicker({}, o)}`,
            line: story.badge,
            title,
        });
    }
    return cards;
}
