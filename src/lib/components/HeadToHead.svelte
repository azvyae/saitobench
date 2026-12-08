<script lang="ts">
import { rememberLocale } from "azvya-network/locale";
import { type Framework, plainName, ROUTES } from "#lib/bench/contract.js";
import AdSlot from "#lib/components/AdSlot.svelte";
import BarChart from "#lib/components/BarChart.svelte";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import Seo from "#lib/components/Seo.svelte";
import { aboutOf } from "#lib/i18n/frameworks.js";
import { HOME } from "#lib/i18n/home.js";
import { m } from "#lib/paraglide/messages.js";
import { type HeadToHead, pairSlug } from "#lib/results/headtohead.js";
import type { ResultMeta } from "#lib/results/markdown.js";
import { ogImageUrl } from "#lib/results/og.js";
import { formatters, storyOf } from "#lib/results/story.js";
import {
    BENCHMARKS_PATH,
    hrefOf,
    type Lang,
    ORIGIN,
    switchLocale,
} from "#lib/site.js";

let {
    h2h,
    lang,
    metaA,
    metaB,
    related,
}: {
    h2h: HeadToHead;
    lang: Lang;
    metaA: ResultMeta;
    metaB: ResultMeta;
    related: { a: Framework; b: Framework }[];
} = $props();

const o = $derived({ locale: lang });
const story = $derived(storyOf(h2h, lang));
const f = $derived(formatters(lang));
const routeItems = $derived(HOME[lang].routes.items);
const routeLabel = (id: string) => ROUTES.find((r) => r.id === id)?.label ?? id;
const path = $derived(hrefOf(`${BENCHMARKS_PATH}${h2h.slug}/`, lang));
/** The later of the two run dates, as an ISO string. */
const measuredAt = $derived(
    [metaA.date, metaB.date].sort().at(-1) ?? metaA.date,
);
const date = $derived(
    new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
        dateStyle: "long",
    }).format(new Date(measuredAt)),
);
const sides = $derived([
    { fw: h2h.a, meta: metaA },
    { fw: h2h.b, meta: metaB },
]);
const relatedFor = (fw: Framework) =>
    related.filter((p) => p.a.id === fw.id || p.b.id === fw.id);

// Structured data: the page is an article about the pair, inside the benchmarks section.
const jsonLd = $derived(
    JSON.stringify([
        {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            about: [h2h.a, h2h.b].map((fw) => ({
                "@type": "SoftwareApplication",
                applicationCategory: "DeveloperApplication",
                name: plainName(fw),
                url: fw.site,
            })),
            dateModified: measuredAt,
            image: ogImageUrl(lang, h2h.slug),
            description: story.lede,
            headline: story.title,
            inLanguage: lang,
            isPartOf: { "@type": "WebSite", name: "saitobench" },
            mainEntityOfPage: `${ORIGIN}${path}`,
            publisher: {
                "@type": "Organization",
                name: "azvya.dev",
                url: ORIGIN,
            },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                ["saitobench", hrefOf("/", lang)],
                [m.crumb_benchmarks({}, o), hrefOf(BENCHMARKS_PATH, lang)],
                [m.h2h_title({ a: story.a, b: story.b }, o), path],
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
    description={story.description}
    imageAlt="{m.h2h_title({ a: story.a, b: story.b }, o)}: {story.badge}"
    {lang}
    ogKey={h2h.slug}
    {path}
    title="{story.title} · saitobench"
    type="article"
/>
<svelte:head>
    {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="hero h2h-hero sb-gridpaper" aria-labelledby="h2h-title">
    <div class="hero__inner">
        <p class="sb-kana hero__kana" lang="ja" aria-hidden="true" data-pull>
            タイマン
        </p>
        <div class="hero__body">
            <nav class="h2h-crumbs" aria-label="Breadcrumb">
                <a href={hrefOf("/", lang)}>saitobench</a>
                <span aria-hidden="true">/</span>
                <a href={hrefOf(BENCHMARKS_PATH, lang)}
                    >{m.crumb_benchmarks({}, o)}</a
                >
            </nav>
            <p class="h2h-kicker">{m.h2h_kicker({}, o)}</p>
            <h1 id="h2h-title">
                {story.a} <span class="h2h-vs">vs</span>
                {story.b}
                <span class="h2h-suffix">{m.h2h_title_suffix({}, o)}</span>
            </h1>
            <p class="h2h-badge" data-margin={h2h.overall.margin}>
                {story.badge}
            </p>
            <p class="hero__lede sb-textbox h2h-lede">{story.lede}</p>
            <p class="h2h-measured">
                {m.h2h_measured(
                    { date, duration: metaA.duration, host: metaA.host },
                    o,
                )}
            </p>
        </div>
    </div>
</section>

<div class="page h2h">
    <AdSlot {lang} name="afterHero" />

    {#each story.routes as r (r.route)}
        {@const duel = h2h.routes.find((x) => x.route === r.route)}
        <section class="spec h2h-route" aria-labelledby="route-{r.route}">
            <div class="spec__head">
                <h2 id="route-{r.route}">{r.heading}</h2>
                <span class="spec__kana sb-num">{routeLabel(r.route)}</span>
            </div>
            {#if routeItems[r.route]}
                <p class="spec__lede">{routeItems[r.route].body}</p>
            {/if}
            {#if duel}
                <div class="sb-plate chart-plate">
                    <BarChart
                        format={f.whole}
                        id="chart-{r.route}"
                        rows={[
                            { fw: h2h.a, value: duel.rps.a },
                            { fw: h2h.b, value: duel.rps.b },
                        ].sort((x, y) => y.value - x.value)}
                        srUnit="requests per second"
                        title={m.chart_rps({}, o)}
                        unit={m.chart_rps_unit({}, o)}
                    />
                </div>
            {/if}
            <div class="h2h-story">
                {#each r.paragraphs as p, i (i)}
                    <p>{p}</p>
                {/each}
            </div>
        </section>
    {/each}

    <section class="spec h2h-route" aria-labelledby="client-h">
        <div class="spec__head">
            <h2 id="client-h">{m.h2h_client_heading({}, o)}</h2>
            <span class="spec__kana sb-num">/client</span>
        </div>
        {#if h2h.client}
            <div class="sb-plate chart-plate">
                <BarChart
                    format={f.ms}
                    id="chart-client"
                    rows={[
                        { fw: h2h.a, value: h2h.client.a },
                        { fw: h2h.b, value: h2h.client.b },
                    ].sort((x, y) => x.value - y.value)}
                    srUnit="ms"
                    title={m.chart_client({}, o)}
                    unit={m.chart_client_unit({}, o)}
                />
            </div>
        {/if}
        <div class="h2h-story">
            {#each story.client as p, i (i)}
                <p>{p}</p>
            {/each}
        </div>
    </section>

    <section class="spec" aria-labelledby="table-h">
        <div class="spec__head">
            <h2 id="table-h">{m.h2h_table_heading({}, o)}</h2>
            <span class="spec__kana sb-num">c=1024</span>
        </div>
        <div class="sb-table-wrap">
            <table class="sb-table">
                <thead>
                    <tr>
                        <th scope="col">{m.h2h_col_route({}, o)}</th>
                        <th scope="col">{m.table_framework({}, o)}</th>
                        <th scope="col">{m.h2h_col_rps({}, o)}</th>
                        <th scope="col">{m.h2h_col_p50({}, o)}</th>
                        <th scope="col">{m.h2h_col_p99({}, o)}</th>
                        <th scope="col">{m.h2h_col_cpu({}, o)}</th>
                        <th scope="col">{m.h2h_col_mem({}, o)}</th>
                        <th scope="col">{m.h2h_col_errors({}, o)}</th>
                    </tr>
                </thead>
                <tbody>
                    {#each h2h.routes as r (r.route)}
                        {#each ["a", "b"] as const as side (side)}
                            <tr>
                                {#if side === "a"}
                                    <th rowspan="2" scope="rowgroup">
                                        {routeLabel(r.route)}
                                    </th>
                                {/if}
                                <th scope="row">
                                    <FrameworkTag fw={h2h[side]} />
                                </th>
                                <td class:h2h-best={r.rps.better === side}>
                                    {f.whole(r.rps[side])}
                                </td>
                                <td class:h2h-best={r.p50.better === side}>
                                    {f.ms(r.p50[side])}
                                </td>
                                <td class:h2h-best={r.p99.better === side}>
                                    {f.ms(r.p99[side])}
                                </td>
                                <td>{f.whole(r.cpu[side])}</td>
                                <td class:h2h-best={r.mem.better === side}>
                                    {f.whole(r.mem[side])}
                                </td>
                                <td>{f.whole(r.errors[side])}</td>
                            </tr>
                        {/each}
                    {/each}
                </tbody>
            </table>
        </div>
    </section>

    <section class="spec h2h-pick" aria-labelledby="pick-h">
        <div class="spec__head">
            <h2 id="pick-h">{m.h2h_pick_heading({}, o)}</h2>
        </div>
        <div class="h2h-story">
            {#each story.pick as p, i (i)}
                <p>{p}</p>
            {/each}
            <p>
                <a href={hrefOf("/", lang)}>{m.h2h_method_link({}, o)}</a>
            </p>
        </div>
    </section>

    <AdSlot {lang} name="inResults" />

    <section class="spec" aria-labelledby="about-h">
        <div class="spec__head">
            <h2 id="about-h">{m.h2h_about_heading({}, o)}</h2>
        </div>
        <div class="h2h-cards">
            {#each sides as s (s.fw.id)}
                <article class="sb-plate h2h-card">
                    <h3><FrameworkTag fw={s.fw} /></h3>
                    <p>{aboutOf(s.fw.id, lang)}</p>
                    <dl>
                        <dt>{m.h2h_version({}, o)}</dt>
                        <dd class="sb-num">{s.meta.version}</dd>
                        <dt>{m.h2h_runtime({}, o)}</dt>
                        <dd class="sb-num">{s.meta.runtime}</dd>
                    </dl>
                    <p class="h2h-links">
                        <a href={s.fw.site} rel="external noopener"
                            >{m.h2h_site({}, o)}</a
                        >
                        <a href={s.fw.source} rel="external noopener"
                            >{m.h2h_source({}, o)}</a
                        >
                    </p>
                </article>
            {/each}
        </div>
    </section>

    <section class="spec" aria-labelledby="related-h">
        <div class="spec__head">
            <h2 id="related-h">{m.h2h_related_heading({}, o)}</h2>
        </div>
        <div class="h2h-related">
            {#each [h2h.a, h2h.b] as fw (fw.id)}
                <nav
                    aria-label={m.h2h_related_with({ name: plainName(fw) }, o)}
                >
                    <h3>{m.h2h_related_with({ name: plainName(fw) }, o)}</h3>
                    <ul>
                        {#each relatedFor(fw) as p (pairSlug(p.a, p.b))}
                            <li>
                                <a
                                    href={hrefOf(
                                        `${BENCHMARKS_PATH}${pairSlug(p.a, p.b)}/`,
                                        lang,
                                    )}
                                    >{plainName(p.a)} vs {plainName(p.b)}</a
                                >
                            </li>
                        {/each}
                    </ul>
                </nav>
            {/each}
        </div>
        <p class="h2h-switch">
            <a
                data-sveltekit-reload
                href={switchLocale(path, lang === "en" ? "id" : "en")}
                onclick={() => rememberLocale(lang === "en" ? "id" : "en")}
                hreflang={lang === "en" ? "id" : "en"}
                >{lang === "en"
                    ? "Baca dalam Bahasa Indonesia"
                    : "Read in English"}</a
            >
        </p>
    </section>

    <AdSlot {lang} name="beforeFooter" />
</div>
