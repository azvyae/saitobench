<script lang="ts">
import { frameworkOf, plainName } from "#lib/bench/contract.js";
import { m } from "#lib/paraglide/messages.js";
import { headToHead, pairSlug, pairsOf } from "#lib/results/headtohead.js";
import type { Result } from "#lib/results/markdown.js";
import { storyOf } from "#lib/results/story.js";
import { BENCHMARKS_PATH, hrefOf, type Lang } from "#lib/site.js";

let { lang, results }: { lang: Lang; results: Result[] } = $props();

const o = $derived({ locale: lang });
const resultOf = (id: string) => results.find((r) => r.meta.framework === id);
const measured = $derived(
    results.flatMap((r) => frameworkOf(r.meta.framework) ?? []),
);
// Grouped by the first framework of each pair, so every page is one click from here.
const groups = $derived(
    measured
        .map((fw) => ({
            fw,
            pairs: pairsOf(measured)
                .filter(([a]) => a.id === fw.id)
                .map(([a, b]) => {
                    const ra = resultOf(a.id);
                    const rb = resultOf(b.id);
                    const h = ra && rb ? headToHead(a, b, ra, rb) : null;
                    return {
                        a,
                        b,
                        badge: h ? storyOf(h, lang).badge : "",
                        margin: h?.overall.margin ?? "tie",
                    };
                }),
        }))
        .filter((g) => g.pairs.length),
);
</script>

{#if groups.length}
    <section class="spec pairs" aria-labelledby="pairs-h" id="head-to-head">
        <div class="spec__head">
            <h2 id="pairs-h">{m.h2h_index_heading({}, o)}</h2>
            <span class="spec__kana" lang="ja" aria-hidden="true"
                >タイマン</span
            >
        </div>
        <p class="spec__lede">{m.h2h_index_lede({}, o)}</p>
        <div class="pairs__groups">
            {#each groups as g (g.fw.id)}
                <nav class="pairs__group" aria-label={plainName(g.fw)}>
                    <h3>{plainName(g.fw)}</h3>
                    <ul>
                        {#each g.pairs as p (pairSlug(p.a, p.b))}
                            <li>
                                <a
                                    href={hrefOf(
                                        `${BENCHMARKS_PATH}${pairSlug(p.a, p.b)}/`,
                                        lang,
                                    )}
                                >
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
                </nav>
            {/each}
        </div>
    </section>
{/if}
