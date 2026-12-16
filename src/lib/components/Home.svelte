<script lang="ts">
import { onMount } from "svelte";
import { CONCURRENCY, ROUTES } from "#lib/bench/contract";
import AdSlot from "#lib/components/AdSlot.svelte";
import Seo from "#lib/components/Seo.svelte";
import { HOME } from "#lib/i18n/home";
import { t } from "#lib/i18n/strings";
import { leaders } from "#lib/motion/print";
import {
    AZVYA_ORIGIN,
    BENCHMARKS_PATH,
    hrefOf,
    type Lang,
    LINKS,
    ORIGIN,
} from "#lib/site";

let { lang }: { lang: Lang } = $props();

const copy = $derived(HOME[lang]);
const maxLevel = CONCURRENCY[CONCURRENCY.length - 1];

// 100 requests, sorted. The 50th, 90th and 99th carry the percentile marks.
const MARKS: Record<number, string> = { 50: "p50", 90: "p90", 99: "p99" };
const dots = Array.from({ length: 100 }, (_, i) => i + 1);
const band = (n: number) =>
    n <= 50 ? "fast" : n <= 90 ? "mid" : n <= 99 ? "slow" : "tail";

// Structured data: the site, its publisher and its source code.
const jsonLd = $derived(
    JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        description: copy.meta.description,
        inLanguage: lang,
        name: "Saitobench",
        publisher: {
            "@type": "Organization",
            name: "azvya.dev",
            url: AZVYA_ORIGIN,
        },
        sameAs: [LINKS.repo],
        url: `${ORIGIN}${hrefOf("/", lang)}`,
    }).replaceAll("<", "\\u003c"),
);

let root: HTMLElement | undefined = $state();

onMount(() => {
    let stop = () => {};
    let gone = false;
    if (root) {
        import("#lib/motion/home")
            .then(({ homeMotion }) => (root ? homeMotion(root) : () => {}))
            .then((fn) => {
                if (gone) fn();
                else stop = fn;
            });
    }
    return () => {
        gone = true;
        stop();
    };
});
</script>

<Seo
    description={copy.meta.description}
    imageAlt="Saitobench: {copy.hero.title}"
    {lang}
    ogKey="home"
    path={hrefOf("/", lang)}
    title={copy.meta.title}
/>
<svelte:head>
    {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<div class="home" bind:this={root}>
    <section class="hero home-hero sb-gridpaper" aria-labelledby="home-title">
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
                    <h1 id="home-title">{copy.hero.title}</h1>
                    <div class="hero__copy">
                        <p class="hero__lede sb-textbox">{copy.hero.lede}</p>
                        <div class="home-hero__actions">
                            <a
                                class="sb-button sb-button--red"
                                href={hrefOf(BENCHMARKS_PATH, lang)}
                                >{copy.hero.compare}</a
                            >
                            <a
                                class="sb-button sb-button--outline"
                                href="#setup"
                                >{copy.hero.method}</a
                            >
                        </div>
                    </div>
                </div>

                <!-- The test box: oha on the left sends requests along the lane into the capped app on the right. -->
                <div class="sb-plate hero__plate rig" {@attach leaders}>
                    <div class="rig__box rig__box--oha">
                        <span class="rig__name">{copy.setup.oha}</span>
                        <span class="rig__note">{copy.setup.ohaNote}</span>
                    </div>
                    <div class="lane" data-lane aria-hidden="true">
                        {#each [0, 1, 2, 3] as i (i)}
                            <span class="lane__packet"></span>
                        {/each}
                    </div>
                    <div class="rig__box rig__box--app">
                        <span class="rig__name">{copy.setup.app}</span>
                        <span class="rig__note">{copy.setup.appNote}</span>
                    </div>
                    <div class="sb-callout hero__callout" aria-hidden="true">
                        <svg aria-hidden="true"><use href="#i-chip" /></svg>
                        <span class="sb-callout__value">2 CPU<br>2 GB</span>
                        <span class="sb-callout__label"
                            >{t(lang, "callout.caps")}</span
                        >
                    </div>
                    <svg
                        class="sb-leader"
                        data-callout=".hero__callout"
                        data-anchor=".rig__box--app"
                        data-ax="0.5"
                        data-ay="1"
                        aria-hidden="true"
                    ></svg>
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
        <section class="spec" id="stack" aria-labelledby="stack-h">
            <div class="spec__head" data-wipe>
                <h2 id="stack-h">{copy.stack.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >スタック</span
                >
            </div>
            <p class="spec__lede">{copy.stack.lede}</p>
            <ol class="steps" data-stagger>
                {#each copy.stack.points as point, i (i)}
                    <li>
                        <span class="steps__n sb-num"
                            >{String(i + 1).padStart(2, "0")}</span
                        ><span>{point}</span>
                    </li>
                {/each}
            </ol>
        </section>

        <section class="spec" id="setup" aria-labelledby="setup-h">
            <div class="spec__head" data-wipe>
                <h2 id="setup-h">{copy.setup.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >セットアップ</span
                >
            </div>
            <p class="spec__lede">{copy.setup.lede}</p>
            <ol class="steps" data-stagger>
                {#each copy.setup.steps as step, i (i)}
                    <li>
                        <span class="steps__n sb-num"
                            >{String(i + 1).padStart(2, "0")}</span
                        ><span>{step}</span>
                    </li>
                {/each}
            </ol>
        </section>

        <section class="spec" id="routes" aria-labelledby="routes-h">
            <div class="spec__head" data-wipe>
                <h2 id="routes-h">{copy.routes.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >ルート</span
                >
            </div>
            <p class="spec__lede">{copy.routes.lede}</p>
            <ul class="route-cards" data-stagger>
                {#each ROUTES as r (r.id)}
                    <li class="route-card sb-plate">
                        <code class="route-card__path"
                            >{r.method} {r.probe.path}</code
                        >
                        <span class="route-card__stress"
                            >{copy.routes.items[r.id]?.stresses}</span
                        >
                        <p>{copy.routes.items[r.id]?.body}</p>
                    </li>
                {/each}
            </ul>
        </section>

        <AdSlot {lang} name="afterHero" />

        <section class="spec" id="metrics" aria-labelledby="metrics-h">
            <div class="spec__head" data-wipe>
                <h2 id="metrics-h">{copy.metrics.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >メトリクス</span
                >
            </div>
            <p class="spec__lede">{copy.metrics.lede}</p>

            <div class="sb-plate dots-plate">
                <dl class="metric metric--wide">
                    <dt>{copy.metrics.latency[0]}</dt>
                    <dd>{copy.metrics.latency[1]}</dd>
                </dl>
                <figure class="dots" data-dots>
                    <ol class="dots__grid" aria-hidden="true">
                        {#each dots as n (n)}
                            <li class="dots__dot dots__dot--{band(n)}">
                                {#if MARKS[n]}
                                    <span class="dots__mark">{MARKS[n]}</span>
                                {/if}
                            </li>
                        {/each}
                    </ol>
                    <figcaption>{copy.metrics.dots}</figcaption>
                </figure>
            </div>

            <div class="metric-grid" data-stagger>
                {#each [
                    copy.metrics.rps,
                    copy.metrics.cpu,
                    copy.metrics.mem,
                    copy.metrics.errors,
                ] as m (m[0])}
                    <dl class="metric sb-plate">
                        <dt>{m[0]}</dt>
                        <dd>{m[1]}</dd>
                    </dl>
                {/each}
            </div>
        </section>

        <section class="spec" id="concurrency" aria-labelledby="conc-h">
            <div class="spec__head" data-wipe>
                <h2 id="conc-h">{copy.concurrency.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >コネクション</span
                >
            </div>
            <p class="spec__lede">{copy.concurrency.lede}</p>
            <ul class="levels">
                {#each copy.concurrency.levels as [level, body] (level)}
                    <li class="level">
                        <span class="level__n sb-num">c={level}</span>
                        <div class="level__track" aria-hidden="true">
                            <div
                                class="level__bar"
                                data-load-bar
                                style:--v="{(Number(level) / maxLevel) * 100}%"
                            ></div>
                        </div>
                        <p>{body}</p>
                    </li>
                {/each}
            </ul>
        </section>

        <section class="spec" id="client" aria-labelledby="client-h">
            <div class="spec__head" data-wipe>
                <h2 id="client-h">{copy.client.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >ブラウザ</span
                >
            </div>
            <p class="spec__lede">{copy.client.lede}</p>
            <ol class="client-steps" data-stagger>
                {#each copy.client.steps as step, i (i)}
                    <li class="sb-pill">
                        <span class="sb-num">{i + 1}</span> {step}
                    </li>
                {/each}
            </ol>
            <p class="spec__note">{copy.client.note}</p>
        </section>

        <section class="spec" id="limits" aria-labelledby="limits-h">
            <div class="spec__head" data-wipe>
                <h2 id="limits-h">{copy.limits.title}</h2>
                <span class="spec__kana" lang="ja" aria-hidden="true"
                    >ゲンカイ</span
                >
            </div>
            <ul class="method-list" data-stagger>
                {#each copy.limits.items as item, i (i)}
                    <li>{item}</li>
                {/each}
            </ul>
        </section>

        <AdSlot {lang} name="beforeFooter" />
    </div>

    <section class="sb-band closing" aria-labelledby="band-title">
        <div class="closing__inner">
            <div class="sb-burst closing__burst" aria-hidden="true" data-stamp>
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
            <h2 id="band-title">{copy.band.title}</h2>
            <a
                class="sb-button sb-button--red"
                href={hrefOf(BENCHMARKS_PATH, lang)}
                >{copy.band.cta}</a
            >
        </div>
    </section>
</div>
