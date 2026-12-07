<script lang="ts">
import {
    CLIENT_ACTIONS,
    type ClientActionId,
    CONCURRENCY,
    frameworkOf,
    ROUTES,
} from "#lib/bench/contract.js";
import BarChart from "#lib/components/BarChart.svelte";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import Icons from "#lib/components/Icons.svelte";
import LatencyChart from "#lib/components/LatencyChart.svelte";
import {
    LOCALE_PATH,
    type Lang,
    type StringKey,
    t,
} from "#lib/i18n/strings.js";
import { leaders } from "#lib/motion/print.js";
import type { Result } from "#lib/results/markdown.js";

let { lang, results }: { lang: Lang; results: Result[] } = $props();

const s = (key: StringKey) => t(lang, key);
const clientKey = (id: ClientActionId): StringKey => `client.${id}`;
const intl = $derived(new Intl.NumberFormat(lang === "id" ? "id-ID" : "en-US"));
const whole = (v: number) => intl.format(Math.round(v));
const ms = (v: number) => (v === 0 ? "0" : v < 10 ? v.toFixed(1) : whole(v));

let route = $state(ROUTES[0].id);
let c = $state<number>(512);

const routeLabel = $derived(ROUTES.find((r) => r.id === route)?.label ?? route);

// One row per framework that has a result for the picked route and concurrency.
const rows = $derived(
    results.flatMap((r) => {
        const fw = frameworkOf(r.meta.framework);
        const row = r.server.find((x) => x.route === route && x.c === c);
        return fw && row ? [{ fw, row, version: r.meta.version }] : [];
    }),
);
const byRps = $derived([...rows].sort((a, b) => b.row.rps - a.row.rps));
const client = $derived(
    results.flatMap((r) => {
        const fw = frameworkOf(r.meta.framework);
        const total = r.client.reduce((sum, x) => sum + x.ms, 0);
        return fw && r.client.length ? [{ fw, value: total }] : [];
    }),
);
const hasResults = $derived(results.length > 0);
const repo = "https://github.com/azvyae/saitobench";
</script>

<svelte:head>
    <title>
        {lang === "id"
            ? "saitobench · benchmark framework web"
            : "saitobench · web framework benchmark"}
    </title>
    <meta content={s("hero.lede")} name="description">
    <link href={LOCALE_PATH.en} hreflang="en" rel="alternate">
    <link href={LOCALE_PATH.id} hreflang="id" rel="alternate">
</svelte:head>

<Icons />

<header class="sb-masthead">
    <div class="sb-masthead__inner">
        <a class="sb-logo" href={LOCALE_PATH[lang]} aria-label="saitobench">
            <span class="sb-logo__name">saitobench</span>
            <span class="sb-logo__kana" lang="ja">サイトベンチ</span>
        </a>
        <nav aria-label="Main">
            <a href="#results" aria-current="page">{s("nav.results")}</a>
            <a href="#method">{s("nav.method")}</a>
            <a href="#contribute">{s("nav.contribute")}</a>
        </nav>
        <nav
            class="sb-seg sb-seg--ink sb-seg--label locale"
            aria-label="Language"
        >
            <a
                href={LOCALE_PATH.en}
                hreflang="en"
                aria-current={lang === "en" ? "page" : undefined}
                >EN</a
            >
            <a
                href={LOCALE_PATH.id}
                hreflang="id"
                aria-current={lang === "id" ? "page" : undefined}
                >ID</a
            >
        </nav>
    </div>
</header>

<main id="top">
    <section
        class="hero sb-gridpaper"
        id="results"
        aria-labelledby="hero-title"
    >
        <div class="hero__inner">
            <p
                class="sb-kana hero__kana"
                lang="ja"
                aria-hidden="true"
                data-pull
            >
                サイトベンチ
            </p>

            <div class="hero__body">
                <div class="hero__intro">
                    <h1 id="hero-title">{s("hero.title")}</h1>
                    <div class="hero__copy">
                        <p class="hero__lede sb-textbox">{s("hero.lede")}</p>
                        <ul class="sb-method" aria-label="Test conditions">
                            <li><b>APP</b><span>2 CPU · 2 GB</span></li>
                            <li><b>OHA</b><span>4 threads · 4 GB</span></li>
                            <li>
                                <b>DB</b
                                ><span
                                    >{lang === "id"
                                        ? "tidak ada, di memori"
                                        : "none, in memory"}</span
                                >
                            </li>
                        </ul>
                    </div>
                </div>

                <div class="hero__controls">
                    <fieldset class="sb-seg sb-seg--label sb-seg--wrap control">
                        <legend class="control__legend">
                            {s("hero.route")}
                        </legend>
                        {#each ROUTES as r (r.id)}
                            <input
                                type="radio"
                                name="route"
                                id="r-{r.id}"
                                value={r.id}
                                bind:group={route}
                            ><label for="r-{r.id}">{r.label}</label>
                        {/each}
                    </fieldset>
                    <fieldset class="sb-seg control">
                        <legend class="control__legend">
                            {s("hero.concurrency")}
                        </legend>
                        {#each CONCURRENCY as level (level)}
                            <input
                                type="radio"
                                name="c"
                                id="c-{level}"
                                value={level}
                                bind:group={c}
                            ><label for="c-{level}">{level}</label>
                        {/each}
                    </fieldset>
                </div>

                <div class="sb-plate hero__plate" {@attach leaders}>
                    {#if hasResults}
                        <BarChart
                            format={whole}
                            id="chart-rps"
                            rows={byRps.map((x) => ({
                                fw: x.fw,
                                value: x.row.rps,
                            }))}
                            srUnit="requests per second"
                            title="{s("chart.rps")} · c={c}"
                            unit={s("chart.rps.unit")}
                        />
                    {:else}
                        <div class="empty">
                            <h2 class="sb-chart__title">{s("empty.title")}</h2>
                            <p>{s("empty.body")}</p>
                            <pre
                                class="sb-code"
                            ><code><span class="c"># {lang === "id"
    ? "satu framework, lalu build ulang situsnya"
    : "one framework, then rebuild the site"}</span>
<span class="k">bun</span> run bench sveltekit
<span class="k">bun</span> run build</code></pre>
                        </div>
                    {/if}
                    <div class="sb-callout hero__callout" aria-hidden="true">
                        <svg aria-hidden="true"><use href="#i-chip" /></svg>
                        <span class="sb-callout__value">2 CPU<br>2 GB</span>
                        <span class="sb-callout__label"
                            >{s("callout.caps")}</span
                        >
                    </div>
                    {#if hasResults}
                        <svg
                            class="sb-leader"
                            data-callout=".hero__callout"
                            data-anchor="#chart-rps .sb-axis__ticks"
                            data-ax="1"
                            aria-hidden="true"
                        ></svg>
                    {/if}
                </div>
            </div>
        </div>
        <div
            class="hero__burst sb-burst"
            aria-hidden="true"
            data-pop
            style:--delay="520ms"
        >
            <svg aria-hidden="true" viewBox="0 0 100 100">
                <use
                    href="#burst"
                    fill="#e0333c"
                    stroke="#1d2a6e"
                    stroke-width="3"
                    stroke-linejoin="round"
                />
            </svg>
            <span class="sb-burst__text" lang="ja">ガッ!!</span>
        </div>
    </section>

    <div class="page">
        {#if hasResults}
            <section class="spec" aria-labelledby="all-h">
                <div class="spec__head">
                    <h2 id="all-h">{s("results.title")}</h2>
                    <span class="spec__kana" lang="ja" aria-hidden="true"
                        >チャート</span
                    >
                </div>
                <p class="spec__lede">
                    {s("results.lede")}
                    <b class="sb-num">{routeLabel} · c={c}</b>
                </p>

                <div class="sb-plate chart-plate" {@attach leaders}>
                    <LatencyChart
                        format={ms}
                        id="chart-latency"
                        rows={[...rows]
                            .sort((a, b) => a.row.p99 - b.row.p99)
                            .map((x) => ({ fw: x.fw, ...x.row }))}
                        title={s("chart.latency")}
                        unit={s("chart.latency.unit")}
                    />
                    <div class="sb-callout lat-callout" aria-hidden="true">
                        <svg aria-hidden="true"><use href="#i-clock" /></svg>
                        <span class="sb-callout__value">p99</span>
                        <span class="sb-callout__label"
                            >{s("callout.p99")}</span
                        >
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
                            format={whole}
                            id="chart-cpu"
                            rows={rows.map((x) => ({
                                fw: x.fw,
                                value: x.row.cpu,
                            }))}
                            srUnit="percent CPU"
                            title={s("chart.cpu")}
                            unit={s("chart.cpu.unit")}
                        />
                    </div>
                    <div class="sb-plate chart-plate">
                        <BarChart
                            format={whole}
                            id="chart-mem"
                            rows={rows.map((x) => ({
                                fw: x.fw,
                                value: x.row.mem,
                            }))}
                            srUnit="MB"
                            title={s("chart.mem")}
                            unit={s("chart.mem.unit")}
                        />
                    </div>
                </div>

                {#if client.length}
                    <div class="sb-plate chart-plate">
                        <BarChart
                            format={ms}
                            id="chart-client"
                            rows={[...client].sort((a, b) => a.value - b.value)}
                            srUnit="ms"
                            title={s("chart.client")}
                            unit={s("chart.client.unit")}
                        />
                    </div>
                {/if}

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
                                    <th scope="row">
                                        <FrameworkTag fw={x.fw} />
                                    </th>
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
                                        <th scope="col">
                                            {s(clientKey(a.id))}
                                        </th>
                                    {/each}
                                    <th scope="col">JS KB</th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each results as r (r.meta.framework)}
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
                                                                x.action ===
                                                                a.id,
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
            </section>
        {/if}

        <section class="spec" id="method" aria-labelledby="method-h">
            <div class="spec__head">
                <h2 id="method-h">{s("method.title")}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >メソッド</span
                >
            </div>
            <ul class="method-list">
                <li>{s("method.limits")}</li>
                <li>{s("method.data")}</li>
                <li>{s("method.load")}</li>
                <li>{s("method.metrics")}</li>
                <li>{s("method.client")}</li>
            </ul>
            <pre
                class="sb-code"
            ><code><span class="c"># {lang === "id" ? "tiap app: 2 CPU, 2 GB" : "each app: 2 CPU, 2 GB"}</span>
<span class="k">docker</span> run --cpus=2 --memory=2g --memory-swap=2g saitobench/sveltekit
<span class="c"># {lang === "id" ? "beban: oha, 4 thread" : "load: oha, 4 threads"}</span>
<span class="k">oha</span> --worker-threads 4 -z 30s -c 512 http://saitobench-app:8080/users/42</code></pre>
        </section>
    </div>

    <section
        class="sb-band closing"
        id="contribute"
        aria-labelledby="band-title"
    >
        <div class="closing__inner">
            <div class="sb-burst closing__burst" aria-hidden="true">
                <svg aria-hidden="true" viewBox="0 0 100 100">
                    <use
                        href="#burst"
                        fill="#c4222c"
                        stroke="#f4ecd8"
                        stroke-width="3"
                        stroke-linejoin="round"
                    />
                </svg>
                <span class="sb-burst__text" lang="ja">ドン!</span>
            </div>
            <h2 id="band-title">{s("band.title")}</h2>
            <a class="sb-button sb-button--red" href={repo}
                ><svg aria-hidden="true"><use href="#i-github" /></svg
                ><span>{s("band.cta")}</span></a
            >
        </div>
    </section>
</main>

<footer class="foot">
    <p><span class="sb-logo__mini">saitobench</span> · {s("foot.note")}</p>
</footer>
