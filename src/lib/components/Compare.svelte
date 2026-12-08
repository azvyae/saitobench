<script lang="ts">
import { onMount, untrack } from "svelte";
import { replaceState } from "$app/navigation";
import {
    CLIENT_ACTIONS,
    type ClientActionId,
    CONCURRENCY,
    FRAMEWORKS,
    frameworkOf,
    ROUTES,
} from "#lib/bench/contract.js";
import AdSlot from "#lib/components/AdSlot.svelte";
import Seo from "#lib/components/Seo.svelte";
import BarChart from "#lib/components/BarChart.svelte";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import LatencyChart from "#lib/components/LatencyChart.svelte";
import { type StringKey, t } from "#lib/i18n/strings.js";
import { leaders } from "#lib/motion/print.js";
import type { Result } from "#lib/results/markdown.js";
import { pairPath } from "#lib/results/headtohead.js";
import { m } from "#lib/paraglide/messages.js";
import { BENCHMARKS_PATH, hrefOf, type Lang } from "#lib/site.js";

let { lang, results }: { lang: Lang; results: Result[] } = $props();

const s = (key: StringKey) => t(lang, key);
const clientKey = (id: ClientActionId): StringKey => `client.${id}`;
const intl = $derived(new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US"));
const whole = (v: number) => intl.format(Math.round(v));
const ms = (v: number) => (v === 0 ? "0" : v < 10 ? v.toFixed(1) : whole(v));

const measured = $derived(new Set(results.map((r) => r.meta.framework)));

let route = $state(ROUTES[0].id);
/** The suite runs one concurrency level. */
const c = CONCURRENCY[0];
/** Picked framework ids. Every measured framework until the reader picks, or ?f= says otherwise. */
// The page is prerendered with every measured framework picked; results never change after that.
let picked = $state<string[]>(untrack(() => [...measured]));
let ready = $state(false);

onMount(() => {
    const params = new URL(location.href).searchParams;
    const fromUrl = (params.get("f") ?? "")
        .split(",")
        .filter((id) => measured.has(id));
    if (fromUrl.length) picked = fromUrl;
    const r = params.get("route");
    if (r && ROUTES.some((x) => x.id === r)) route = r;
    ready = true;
});

// Keep the choice in the address, so a comparison can be shared as a link.
$effect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    const all = picked.length === measured.size;
    if (all) url.searchParams.delete("f");
    else url.searchParams.set("f", picked.join(","));
    // The first route is the default and stays out of the address, like a full selection.
    if (route === ROUTES[0].id) url.searchParams.delete("route");
    else url.searchParams.set("route", route);
    url.searchParams.delete("c");
    if (url.href !== location.href) replaceState(url, {});
});

const shown = $derived(
    results.filter((r) => picked.includes(r.meta.framework)),
);
const routeLabel = $derived(ROUTES.find((r) => r.id === route)?.label ?? route);
const rows = $derived(
    shown.flatMap((r) => {
        const fw = frameworkOf(r.meta.framework);
        const row = r.server.find((x) => x.route === route && x.c === c);
        return fw && row ? [{ fw, row, version: r.meta.version }] : [];
    }),
);
const byRps = $derived([...rows].sort((a, b) => b.row.rps - a.row.rps));
const client = $derived(
    shown.flatMap((r) => {
        const fw = frameworkOf(r.meta.framework);
        const total = r.client.reduce((sum, x) => sum + x.ms, 0);
        return fw && r.client.length ? [{ fw, value: total }] : [];
    }),
);
const hasResults = $derived(results.length > 0);
/** With exactly two frameworks picked, their head-to-head page is one click away. */
const duo = $derived.by(() => {
    if (picked.length !== 2) return null;
    const [a, b] = FRAMEWORKS.filter((f) => picked.includes(f.id));
    return a && b ? { a, b, href: hrefOf(pairPath(a, b), lang) } : null;
});
</script>

<Seo
    description={s("compare.lede")}
    imageAlt="saitobench: {s("compare.title")}"
    {lang}
    ogKey="benchmarks"
    path={hrefOf(BENCHMARKS_PATH, lang)}
    title="{s("compare.title")} · saitobench"
/>

<section class="hero compare-hero sb-gridpaper" aria-labelledby="compare-title">
    <div class="hero__inner">
        <p class="sb-kana hero__kana" lang="ja" aria-hidden="true" data-pull>
            ヒカク
        </p>

        <div class="hero__body">
            <div class="hero__intro">
                <h1 id="compare-title">{s("compare.title")}</h1>
                <div class="hero__copy">
                    <p class="hero__lede sb-textbox">{s("compare.lede")}</p>
                    <ul class="sb-method" aria-label="Test conditions">
                        <li><b>APP</b><span>2 CPU · 2 GB</span></li>
                        <li><b>OHA</b><span>4 threads · 4 GB</span></li>
                        <li><b>C</b><span>{c}</span></li>
                    </ul>
                </div>
            </div>

            {#if hasResults}
                <fieldset class="picker">
                    <legend class="control__legend">{s("compare.pick")}</legend>
                    <div class="picker__chips">
                        {#each FRAMEWORKS as fw (fw.id)}
                            <label
                                class="picker__chip"
                                class:is-off={!measured.has(fw.id)}
                                for="pick-{fw.id}"
                            >
                                <input
                                    bind:group={picked}
                                    disabled={!measured.has(fw.id)}
                                    id="pick-{fw.id}"
                                    type="checkbox"
                                    value={fw.id}
                                >
                                <span class="sb-tag"
                                    ><span
                                        class="sb-tag__swatch"
                                        data-series={fw.series}
                                    ></span>{fw.name}</span
                                >
                                {#if !measured.has(fw.id)}
                                    <span class="picker__note"
                                        >{s("compare.notyet")}</span
                                    >
                                {/if}
                            </label>
                        {/each}
                    </div>
                    {#if duo}
                        <a
                            class="sb-button sb-button--red picker__duo"
                            href={duo.href}
                            >{m.h2h_index_open(
                                { a: duo.a.name, b: duo.b.name },
                                { locale: lang },
                            )}</a
                        >
                    {/if}
                    <div class="picker__actions">
                        <button
                            class="sb-button sb-button--outline"
                            onclick={() => (picked = [...measured])}
                            type="button"
                        >
                            {s("compare.all")}
                        </button>
                        <button
                            class="sb-button sb-button--outline"
                            onclick={() => (picked = [])}
                            type="button"
                        >
                            {s("compare.none")}
                        </button>
                    </div>
                </fieldset>

                <div class="hero__controls">
                    <fieldset class="sb-seg sb-seg--label sb-seg--wrap control">
                        <legend class="control__legend">
                            {s("hero.route")}
                        </legend>
                        {#each ROUTES as r (r.id)}
                            <input
                                bind:group={route}
                                id="r-{r.id}"
                                name="route"
                                type="radio"
                                value={r.id}
                            ><label for="r-{r.id}">{r.label}</label>
                        {/each}
                    </fieldset>
                </div>
            {/if}

            <div class="sb-plate hero__plate" {@attach leaders}>
                {#if !hasResults}
                    <div class="empty">
                        <h2 class="sb-chart__title">{s("empty.title")}</h2>
                        <p>{s("empty.body")}</p>
                        <pre
                            class="sb-code"
                        ><code><span class="c"># {s("empty.code")}</span>
<span class="k">bun</span> run bench sveltekit-node
<span class="k">bun</span> run build</code></pre>
                    </div>
                {:else if rows.length === 0}
                    <div class="empty">
                        <h2 class="sb-chart__title">
                            {s("compare.emptyTitle")}
                        </h2>
                        <p>{s("compare.emptyBody")}</p>
                    </div>
                {:else}
                    <BarChart
                        better="higher"
                        format={whole}
                        id="chart-rps"
                        {lang}
                        rows={byRps.map((x) => ({
                            fw: x.fw,
                            value: x.row.rps,
                        }))}
                        srUnit="requests per second"
                        title="{s("chart.rps")} · c={c}"
                        unit={s("chart.rps.unit")}
                    />
                    <svg
                        class="sb-leader"
                        data-callout=".hero__callout"
                        data-anchor="#chart-rps .sb-axis__ticks"
                        data-ax="1"
                        aria-hidden="true"
                    ></svg>
                {/if}
                <div class="sb-callout hero__callout" aria-hidden="true">
                    <svg aria-hidden="true"><use href="#i-chip" /></svg>
                    <span class="sb-callout__value">2 CPU<br>2 GB</span>
                    <span class="sb-callout__label">{s("callout.caps")}</span>
                </div>
            </div>
        </div>
    </div>
</section>

<div class="page">
    <AdSlot {lang} name="afterHero" />

    {#if rows.length}
        <section class="spec" aria-labelledby="all-h">
            <div class="spec__head">
                <h2 id="all-h">{s("results.title")}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >チャート</span
                >
            </div>
            <p class="spec__lede">
                {s("results.lede")} <b class="sb-num">{routeLabel} · c={c}</b>
            </p>

            <div class="sb-plate chart-plate" {@attach leaders}>
                <LatencyChart
                    format={ms}
                    id="chart-latency"
                    {lang}
                    rows={[...rows]
                        .sort((a, b) => a.row.p99 - b.row.p99)
                        .map((x) => ({ fw: x.fw, ...x.row }))}
                    title={s("chart.latency")}
                    unit={s("chart.latency.unit")}
                />
                <div class="sb-callout lat-callout" aria-hidden="true">
                    <svg aria-hidden="true"><use href="#i-clock" /></svg>
                    <span class="sb-callout__value">p99</span>
                    <span class="sb-callout__label">{s("callout.p99")}</span>
                </div>
                <svg
                    class="sb-leader"
                    data-callout=".lat-callout"
                    data-anchor="#chart-latency .sb-row:last-child .sb-lat__whisker"
                    data-ax="1"
                    data-ay="0"
                    data-dy="-14"
                    aria-hidden="true"
                ></svg>
            </div>

            <div class="chart-pair">
                <div class="sb-plate chart-plate">
                    <BarChart
                        better="lower"
                        format={whole}
                        id="chart-cpu"
                        {lang}
                        rows={rows
                            .map((x) => ({ fw: x.fw, value: x.row.cpu }))
                            .sort((a, b) => a.value - b.value)}
                        srUnit="percent CPU"
                        title={s("chart.cpu")}
                        unit={s("chart.cpu.unit")}
                    />
                </div>
                <div class="sb-plate chart-plate">
                    <BarChart
                        better="lower"
                        format={whole}
                        id="chart-mem"
                        {lang}
                        rows={rows
                            .map((x) => ({ fw: x.fw, value: x.row.mem }))
                            .sort((a, b) => a.value - b.value)}
                        srUnit="MB"
                        title={s("chart.mem")}
                        unit={s("chart.mem.unit")}
                    />
                </div>
            </div>

            {#if client.length}
                <div class="sb-plate chart-plate">
                    <BarChart
                        better="lower"
                        format={ms}
                        id="chart-client"
                        {lang}
                        rows={[...client].sort((a, b) => a.value - b.value)}
                        srUnit="ms"
                        title={s("chart.client")}
                        unit={s("chart.client.unit")}
                    />
                </div>
            {/if}

            <AdSlot {lang} name="inResults" />

            <div class="sb-table-wrap">
                <table class="sb-table">
                    <caption>
                        {routeLabel} {s("table.caption")}{c}
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">{s("table.framework")}</th>
                            <th scope="col">{s("table.version")}</th>
                            <th scope="col">RPS</th>
                            <th scope="col">p50 ms</th>
                            <th scope="col">p90 ms</th>
                            <th scope="col">p99 ms</th>
                            <th scope="col">CPU %</th>
                            <th scope="col">Mem MB</th>
                            <th scope="col">{s("table.errors")}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each byRps as x (x.fw.id)}
                            <tr>
                                <th scope="row"><FrameworkTag fw={x.fw} /></th>
                                <td>{x.version}</td>
                                <td>{whole(x.row.rps)}</td>
                                <td>{ms(x.row.p50)}</td>
                                <td>{ms(x.row.p90)}</td>
                                <td>{ms(x.row.p99)}</td>
                                <td>{whole(x.row.cpu)}</td>
                                <td>{whole(x.row.mem)}</td>
                                <td>{whole(x.row.errors)}</td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            {#if client.length}
                <div class="sb-table-wrap">
                    <table class="sb-table">
                        <caption>
                            {s("chart.client")}, ms
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">{s("table.framework")}</th>
                                {#each CLIENT_ACTIONS as a (a.id)}
                                    <th scope="col">{s(clientKey(a.id))}</th>
                                {/each}
                                <th scope="col">JS KB</th>
                            </tr>
                        </thead>
                        <tbody>
                            {#each shown as r (r.meta.framework)}
                                {@const fw = frameworkOf(r.meta.framework)}
                                {#if fw && r.client.length}
                                    <tr>
                                        <th scope="row">
                                            <FrameworkTag {fw} />
                                        </th>
                                        {#each CLIENT_ACTIONS as a (a.id)}
                                            <td>
                                                {ms(
                                                    r.client.find(
                                                        (x) =>
                                                            x.action === a.id,
                                                    )?.ms ?? 0,
                                                )}
                                            </td>
                                        {/each}
                                        <td>
                                            {r.jsKb === null
                                                ? "n/a"
                                                : ms(r.jsKb)}
                                        </td>
                                    </tr>
                                {/if}
                            {/each}
                        </tbody>
                    </table>
                </div>
            {/if}

            <p class="compare-method">
                {s("compare.method")}
                <a href={hrefOf("/", lang)}>{s("compare.methodLink")}</a>
            </p>
        </section>
    {/if}

    <AdSlot {lang} name="beforeFooter" />
</div>
