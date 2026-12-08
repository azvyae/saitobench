<script lang="ts">
// The guides hub: every guide in one list, each card linking to its page in the reader's language.
import AdSlot from "#lib/components/AdSlot.svelte";
import Seo from "#lib/components/Seo.svelte";
import { GUIDE_COPY, GUIDES_HUB } from "#lib/i18n/guides";
import { m } from "#lib/paraglide/messages.js";
import { GUIDES_PATH, guidePath } from "#lib/results/guide-paths";
import { TOPICS } from "#lib/results/guides";
import { BENCHMARKS_PATH, hrefOf, type Lang, ORIGIN } from "#lib/site";

let { lang }: { lang: Lang } = $props();

const o = $derived({ locale: lang });
const copy = $derived(GUIDES_HUB[lang]);
const path = $derived(hrefOf(GUIDES_PATH, lang));
const guides = $derived(
    TOPICS.map((t) => ({
        card: GUIDE_COPY[t.slug][lang].card,
        href: hrefOf(guidePath(t.slug), lang),
        kana: t.kana,
        slug: t.slug,
    })),
);

const jsonLd = $derived(
    JSON.stringify([
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            description: copy.meta.description,
            inLanguage: lang,
            mainEntity: {
                "@type": "ItemList",
                itemListElement: guides.map((g, i) => ({
                    "@type": "ListItem",
                    name: g.card.title,
                    position: i + 1,
                    url: `${ORIGIN}${g.href}`,
                })),
            },
            name: copy.hero.title,
            url: `${ORIGIN}${path}`,
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                ["saitobench", hrefOf("/", lang)],
                [m.guide_crumb({}, o), path],
            ].map(([name, href], i) => ({
                "@type": "ListItem",
                item: `${ORIGIN}${href}`,
                name,
                position: i + 1,
            })),
        },
    ]).replaceAll("<", "\\u003c"),
);
</script>

<Seo
    description={copy.meta.description}
    imageAlt="saitobench: {copy.card.title}"
    {lang}
    ogKey="guides"
    {path}
    title={copy.meta.title}
/>
<svelte:head>
    {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="hero guide-hero sb-gridpaper" aria-labelledby="guides-title">
    <div class="hero__inner">
        <p class="sb-kana hero__kana" lang="ja" aria-hidden="true" data-pull>
            ガイド
        </p>
        <div class="hero__body">
            <div class="hero__intro">
                <nav class="h2h-crumbs" aria-label="Breadcrumb">
                    <a href={hrefOf("/", lang)}>saitobench</a>
                </nav>
                <h1 id="guides-title">{copy.hero.title}</h1>
                <div class="hero__copy">
                    <p class="hero__lede sb-textbox">{copy.hero.lede}</p>
                </div>
            </div>
        </div>
    </div>
</section>

<div class="page guide">
    <AdSlot {lang} name="afterHero" />

    <section class="spec" aria-labelledby="list-h">
        <div class="spec__head">
            <h2 id="list-h">{m.guide_crumb({}, o)}</h2>
            <span class="spec__kana" lang="ja" aria-hidden="true">ガイド</span>
        </div>
        {#each copy.intro as p, i (i)}
            <p class="spec__lede">{p}</p>
        {/each}
        <ul class="guide-cards">
            {#each guides as g (g.slug)}
                <li>
                    <a class="sb-plate guide-card" href={g.href}>
                        <span
                            class="guide-card__kana"
                            lang="ja"
                            aria-hidden="true"
                            >{g.kana}</span
                        >
                        <span class="guide-card__title">{g.card.title}</span>
                        <span class="guide-card__line">{g.card.line}</span>
                        <span class="guide-card__open"
                            >{m.guide_hub_open({}, o)}</span
                        >
                    </a>
                </li>
            {/each}
        </ul>
    </section>

    <AdSlot {lang} name="beforeFooter" />
</div>

<section class="sb-band closing" aria-labelledby="band-title">
    <div class="closing__inner">
        <h2 id="band-title">{copy.closing.title}</h2>
        <a class="sb-button sb-button--red" href={hrefOf(BENCHMARKS_PATH, lang)}
            >{copy.closing.cta}</a
        >
    </div>
</section>
