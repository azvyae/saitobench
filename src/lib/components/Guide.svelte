<script lang="ts">
// One guide page: hero with the verdict from the results, one section per panel (chart, table, prompt or pair
// links) under its hand-written copy, then how it works, the FAQ, related guides and a closing band.
import { CLIENT_ACTIONS, frameworkOf, plainName } from "#lib/bench/contract";
import AdSlot from "#lib/components/AdSlot.svelte";
import BarChart from "#lib/components/BarChart.svelte";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import Seo from "#lib/components/Seo.svelte";
import { GUIDE_COPY } from "#lib/i18n/guides";
import { m } from "#lib/paraglide/messages.js";
import {
    barsVerdict,
    capacityVerdict,
    chartLabels,
    clientActionLabel,
    errorsVerdict,
    fillPrompt,
    jsVerdict,
    type Panel,
    panelLabel,
    promptPick,
    rank,
    select,
    type Topic,
} from "#lib/results/guides";
import { GUIDES_PATH, guidePath } from "#lib/results/guide-paths";
import { headToHead, pairOf, pairPath } from "#lib/results/headtohead";
import type { Result } from "#lib/results/markdown";
import { ogImageUrl } from "#lib/results/og";
import { formatters, storyOf } from "#lib/results/story";
import { AZVYA_ORIGIN, hrefOf, type Lang, LINKS, ORIGIN } from "#lib/site";

let { lang, results, topic }: { lang: Lang; results: Result[]; topic: Topic } =
    $props();

const o = $derived({ locale: lang });
const copy = $derived(GUIDE_COPY[topic.slug][lang]);
const f = $derived(formatters(lang));
const fmt = (kind: "whole" | "ms") => (kind === "whole" ? f.whole : f.ms);
const ctx = $derived({ lang, results });
const take = $derived(topic.take(ctx));
const primary = $derived(hrefOf(topic.primary(ctx), lang));
const path = $derived(hrefOf(guidePath(topic.slug), lang));
const resultOf = (id: string) => results.find((r) => r.meta.framework === id);
const lastRun = $derived(
    results
        .map((r) => r.meta.date)
        .sort()
        .at(-1) ?? "",
);
const lastDay = $derived(
    lastRun
        ? new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
              dateStyle: "long",
          }).format(new Date(lastRun))
        : "",
);
const runDay = (iso: string) =>
    new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
        dateStyle: "medium",
    }).format(new Date(iso));

/** A head-to-head with its verdict badge, when both results exist. */
const pairsOf = (pairs: readonly (readonly [string, string])[]) =>
    pairs.flatMap(([x, y]) => {
        const pair = pairOf(`${x}-vs-${y}`);
        const ra = resultOf(x);
        const rb = resultOf(y);
        if (!pair || !ra || !rb) return [];
        const h = headToHead(pair[0], pair[1], ra, rb);
        return [
            {
                a: pair[0],
                b: pair[1],
                badge: storyOf(h, lang).badge,
                href: hrefOf(pairPath(pair[0], pair[1]), lang),
                margin: h.overall.margin,
            },
        ];
    });

const pick = $derived(promptPick(results));
const relatedPairs = $derived(pairsOf(topic.pairs));

const serverRows = (panel: Extract<Panel, { route: string }>) =>
    select(results, "only" in panel ? panel.only : undefined).flatMap((r) => {
        const fw = frameworkOf(r.meta.framework);
        const row = r.server.find((x) => x.route === panel.route);
        return fw && row ? [{ fw, row, version: r.meta.version }] : [];
    });

const faqLd = $derived({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faq.map((x) => ({
        "@type": "Question",
        acceptedAnswer: { "@type": "Answer", text: x.a },
        name: x.q,
    })),
});
const jsonLd = $derived(
    JSON.stringify([
        {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            dateModified: lastRun,
            description: copy.meta.description,
            headline: copy.hero.title,
            image: ogImageUrl(lang, `guide-${topic.slug}`),
            inLanguage: lang,
            isPartOf: { "@type": "WebSite", name: "saitobench" },
            mainEntityOfPage: `${ORIGIN}${path}`,
            publisher: {
                "@type": "Organization",
                name: "azvya.dev",
                url: AZVYA_ORIGIN,
            },
        },
        faqLd,
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                ["saitobench", hrefOf("/", lang)],
                [m.guide_crumb({}, o), hrefOf(GUIDES_PATH, lang)],
                [copy.card.title, path],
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
    ogKey="guide-{topic.slug}"
    {path}
    title={copy.meta.title}
    type="article"
/>
<svelte:head>
    {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<section class="hero guide-hero sb-gridpaper" aria-labelledby="guide-title">
    <div class="hero__inner">
        <p class="sb-kana hero__kana" lang="ja" aria-hidden="true" data-pull>
            {topic.kana}
        </p>
        <div class="hero__body">
            <div class="hero__intro">
                <nav class="h2h-crumbs" aria-label="Breadcrumb">
                    <a href={hrefOf("/", lang)}>Saitobench</a>
                    <span aria-hidden="true">/</span>
                    <a href={hrefOf(GUIDES_PATH, lang)}
                        >{m.guide_crumb({}, o)}</a
                    >
                </nav>
                <p class="h2h-kicker">{m.guide_kicker({}, o)}</p>
                <h1 id="guide-title">{copy.hero.title}</h1>
                <div class="hero__copy">
                    <p class="hero__lede sb-textbox">{copy.hero.lede}</p>
                    <div class="home-hero__actions">
                        <a class="sb-button sb-button--red" href={primary}
                            >{copy.hero.cta}</a
                        >
                        <a class="sb-button sb-button--outline" href="#how"
                            >{m.guide_method({}, o)}</a
                        >
                    </div>
                </div>
            </div>
            {#if take.length}
                <div class="sb-plate hero__plate guide-take">
                    <p class="h2h-kicker">{m.guide_take_heading({}, o)}</p>
                    {#each take as sentence, i (i)}
                        <p class="guide-take__line">{sentence}</p>
                    {/each}
                    {#if lastDay}
                        <p class="h2h-measured">
                            {m.guide_measured(
                                { date: lastDay, n: String(results.length) },
                                o,
                            )}
                        </p>
                    {/if}
                </div>
            {/if}
        </div>
    </div>
</section>

<div class="page guide">
    <AdSlot {lang} name="afterHero" />

    {#each topic.panels as panel, i (i)}
        {@const section = copy.sections[i]}
        {#if section}
            <section class="spec" aria-labelledby="sec-{i}">
                <div class="spec__head">
                    <h2 id="sec-{i}">{section.title}</h2>
                    <span class="spec__kana sb-num guide-label"
                        >{panelLabel(panel)}</span
                    >
                </div>
                <div class="h2h-story">
                    {#each section.body as p, j (j)}
                        <p>{p}</p>
                    {/each}
                </div>

                {#if panel.kind === "bars"}
                    {@const rows = rank(
                        select(results, panel.only, panel.except),
                        panel.metric,
                        panel.route,
                        panel.action,
                    )}
                    {@const labels = chartLabels(
                        panel.metric,
                        lang,
                        panel.action,
                    )}
                    {#if rows.length}
                        <div class="sb-plate chart-plate">
                            <BarChart
                                better={labels.better}
                                format={fmt(labels.format)}
                                id="chart-{i}"
                                {lang}
                                rows={rows.map((r) => ({
                                    fw: r.fw,
                                    value: r.value,
                                }))}
                                srUnit={labels.srUnit}
                                title={labels.title}
                                unit={labels.unit}
                            />
                        </div>
                        <div class="h2h-story guide-verdict">
                            {#each barsVerdict(
                                rows,
                                panel.metric,
                                lang,
                            ) as v, j (j)}
                                <p>{v}</p>
                            {/each}
                        </div>
                    {/if}
                {:else if panel.kind === "table" || panel.kind === "capacity"}
                    {@const rows = serverRows(panel).sort(
                        (a, b) => b.row.rps - a.row.rps,
                    )}
                    {#if rows.length}
                        <div class="sb-table-wrap">
                            <table class="sb-table">
                                <thead>
                                    <tr>
                                        <th scope="col">
                                            {m.table_framework({}, o)}
                                        </th>
                                        {#if panel.kind === "table"}
                                            <th scope="col">
                                                {m.table_version({}, o)}
                                            </th>
                                        {/if}
                                        <th scope="col">RPS</th>
                                        {#if panel.kind === "capacity"}
                                            <th scope="col">
                                                {m.guide_col_permin({}, o)}
                                            </th>
                                        {/if}
                                        <th scope="col">p50 ms</th>
                                        <th scope="col">p99 ms</th>
                                        {#if panel.kind === "table"}
                                            <th scope="col">CPU %</th>
                                        {/if}
                                        <th scope="col">Mem MB</th>
                                        <th scope="col">
                                            {m.table_errors({}, o)}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {#each rows as x (x.fw.id)}
                                        <tr>
                                            <th scope="row">
                                                <FrameworkTag fw={x.fw} />
                                            </th>
                                            {#if panel.kind === "table"}
                                                <td>{x.version}</td>
                                            {/if}
                                            <td>{f.whole(x.row.rps)}</td>
                                            {#if panel.kind === "capacity"}
                                                <td>
                                                    {f.whole(x.row.rps * 60)}
                                                </td>
                                            {/if}
                                            <td>{f.ms(x.row.p50)}</td>
                                            <td>{f.ms(x.row.p99)}</td>
                                            {#if panel.kind === "table"}
                                                <td>{f.whole(x.row.cpu)}</td>
                                            {/if}
                                            <td>{f.whole(x.row.mem)}</td>
                                            <td>{f.whole(x.row.errors)}</td>
                                        </tr>
                                    {/each}
                                </tbody>
                            </table>
                        </div>
                        <div class="h2h-story guide-verdict">
                            {#if panel.kind === "capacity"}
                                {#each capacityVerdict(
                                    results,
                                    panel.route,
                                    lang,
                                ) as v, j (j)}
                                    <p>{v}</p>
                                {/each}
                            {/if}
                            <p>
                                {errorsVerdict(
                                    select(
                                        results,
                                        "only" in panel
                                            ? panel.only
                                            : undefined,
                                    ),
                                    panel.route,
                                    lang,
                                )}
                            </p>
                        </div>
                    {/if}
                {:else if panel.kind === "client"}
                    {@const shown = select(results, panel.only).filter(
                        (r) => r.client.length,
                    )}
                    <div class="sb-table-wrap">
                        <table class="sb-table">
                            <thead>
                                <tr>
                                    <th scope="col">
                                        {m.table_framework({}, o)}
                                    </th>
                                    {#each CLIENT_ACTIONS as a (a.id)}
                                        <th scope="col">
                                            {clientActionLabel(a.id, lang)}
                                        </th>
                                    {/each}
                                    <th scope="col">JS KB</th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each shown as r (r.meta.framework)}
                                    {@const fw = frameworkOf(r.meta.framework)}
                                    {#if fw}
                                        <tr>
                                            <th scope="row">
                                                <FrameworkTag {fw} />
                                            </th>
                                            {#each CLIENT_ACTIONS as a (a.id)}
                                                <td>
                                                    {f.ms(
                                                        r.client.find(
                                                            (x) =>
                                                                x.action ===
                                                                a.id,
                                                        )?.ms ?? 0,
                                                    )}
                                                </td>
                                            {/each}
                                            <td>
                                                {r.jsKb === null
                                                    ? "n/a"
                                                    : f.ms(r.jsKb)}
                                            </td>
                                        </tr>
                                    {/if}
                                {/each}
                            </tbody>
                        </table>
                    </div>
                    <div class="h2h-story guide-verdict">
                        {#each jsVerdict(shown, lang) as v, j (j)}
                            <p>{v}</p>
                        {/each}
                    </div>
                {:else if panel.kind === "runs"}
                    <div class="sb-table-wrap">
                        <table class="sb-table">
                            <thead>
                                <tr>
                                    <th scope="col">
                                        {m.table_framework({}, o)}
                                    </th>
                                    <th scope="col">
                                        {m.table_version({}, o)}
                                    </th>
                                    <th scope="col">
                                        {m.guide_col_runtime({}, o)}
                                    </th>
                                    <th scope="col">
                                        {m.guide_col_date({}, o)}
                                    </th>
                                    <th scope="col">
                                        {m.guide_col_duration({}, o)}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each results as r (r.meta.framework)}
                                    {@const fw = frameworkOf(r.meta.framework)}
                                    {#if fw}
                                        <tr>
                                            <th scope="row">
                                                <FrameworkTag {fw} />
                                            </th>
                                            <td>{r.meta.version}</td>
                                            <td>{r.meta.runtime}</td>
                                            <td>{runDay(r.meta.date)}</td>
                                            <td>{r.meta.duration}</td>
                                        </tr>
                                    {/if}
                                {/each}
                            </tbody>
                        </table>
                    </div>
                {:else if panel.kind === "commands"}
                    {@const id = results[0]?.meta.framework ?? "sveltekit-node"}
                    <pre
                        class="sb-code"
                    ><code><span class="c"># {m.guide_cmd_clone({}, o)}</span>
<span class="k">git</span> clone {LINKS.repo}
<span class="k">cd</span> saitobench
<span class="k">bun</span> install
<span class="c"># {m.guide_cmd_verify({}, o)}</span>
<span class="k">bun</span> run bench:verify {id}
<span class="c"># {m.guide_cmd_bench({}, o)}</span>
<span class="k">bun</span> run bench {id}
<span class="c"># {m.guide_cmd_build({}, o)}</span>
<span class="k">bun</span> run build</code></pre>
                    <p class="h2h-story">
                        <a href={LINKS.contract} rel="external noopener"
                            >docs/CONTRACT.md</a
                        >
                    </p>
                {:else if panel.kind === "prompt"}
                    {#if pick && copy.prompt}
                        <figure class="guide-prompt">
                            <figcaption class="h2h-kicker">
                                {m.guide_prompt_label({}, o)} ·
                                {plainName(pick.top.fw)}
                            </figcaption>
                            <pre class="sb-code"><code
                                    >{fillPrompt(copy.prompt, pick.top).join("\n")}</code
                                ></pre>
                        </figure>
                    {/if}
                {:else if panel.kind === "pairs"}
                    {@const list = pairsOf(panel.pairs)}
                    {#if list.length}
                        <ul class="pairs__list">
                            {#each list as p (p.href)}
                                <li>
                                    <a href={p.href}>
                                        <span class="pairs__name"
                                            >{plainName(p.a)} vs
                                            {plainName(p.b)}</span
                                        >
                                        <span
                                            class="pairs__badge"
                                            data-margin={p.margin}
                                            >{p.badge}</span
                                        >
                                    </a>
                                </li>
                            {/each}
                        </ul>
                    {/if}
                {/if}
            </section>
        {/if}
    {/each}

    <AdSlot {lang} name="inResults" />

    <section class="spec" id="how" aria-labelledby="how-h">
        <div class="spec__head">
            <h2 id="how-h">{m.guide_how_heading({}, o)}</h2>
            <span class="spec__kana" lang="ja" aria-hidden="true"
                >ホウホウ</span
            >
        </div>
        <ol class="steps">
            {#each copy.steps as step, i (i)}
                <li>
                    <span class="steps__n">{i + 1}</span>
                    <span>{step}</span>
                </li>
            {/each}
        </ol>
        <p class="h2h-story">
            <a href={hrefOf("/", lang)}>{m.h2h_method_link({}, o)}</a>
        </p>
    </section>

    <section class="spec" aria-labelledby="faq-h">
        <div class="spec__head">
            <h2 id="faq-h">{m.guide_faq_heading({}, o)}</h2>
            <span class="spec__kana" lang="ja" aria-hidden="true"
                >シツモン</span
            >
        </div>
        <dl class="guide-faq">
            {#each copy.faq as x, i (i)}
                <div class="sb-plate guide-faq__item">
                    <dt>{x.q}</dt>
                    <dd>{x.a}</dd>
                </div>
            {/each}
        </dl>
    </section>

    <section class="spec" aria-labelledby="related-h">
        <div class="spec__head">
            <h2 id="related-h">{m.guide_related_heading({}, o)}</h2>
        </div>
        <div class="h2h-related">
            <nav aria-label={m.guide_related_heading({}, o)}>
                <h3>{m.guide_crumb({}, o)}</h3>
                <ul>
                    {#each topic.related as slug, i (slug)}
                        <li>
                            <a href={hrefOf(guidePath(slug), lang)}
                                >{copy.related[i]}</a
                            >
                        </li>
                    {/each}
                </ul>
            </nav>
            {#if relatedPairs.length}
                <nav aria-label={m.guide_pairs_heading({}, o)}>
                    <h3>{m.guide_pairs_heading({}, o)}</h3>
                    <ul>
                        {#each relatedPairs as p (p.href)}
                            <li>
                                <a href={p.href}
                                    >{plainName(p.a)} vs {plainName(p.b)}</a
                                >
                            </li>
                        {/each}
                    </ul>
                </nav>
            {/if}
        </div>
    </section>

    <AdSlot {lang} name="beforeFooter" />
</div>

<section class="sb-band closing" aria-labelledby="band-title">
    <div class="closing__inner">
        <h2 id="band-title">{copy.closing.title}</h2>
        <a class="sb-button sb-button--red" href={primary}
            >{copy.closing.cta}</a
        >
    </div>
</section>
