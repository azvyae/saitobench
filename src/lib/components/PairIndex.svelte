<script lang="ts">
import { plainName } from "#lib/bench/contract.js";
import { m } from "#lib/paraglide/messages.js";
import {
    headToHead,
    latestPairs,
    pairPath,
    pairSlug,
} from "#lib/results/headtohead.js";
import type { Result } from "#lib/results/markdown.js";
import { storyOf } from "#lib/results/story.js";
import { hrefOf, type Lang } from "#lib/site.js";

let { lang, results }: { lang: Lang; results: Result[] } = $props();

const o = $derived({ locale: lang });
const resultOf = (id: string) => results.find((r) => r.meta.framework === id);
// The six newest pairs; the rest are one click further, from the related list on every head-to-head page.
const pairs = $derived(
    latestPairs(results).map(([a, b]) => {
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
);
</script>

{#if pairs.length}
    <section class="spec pairs" aria-labelledby="pairs-h" id="head-to-head">
        <div class="spec__head">
            <h2 id="pairs-h">{m.h2h_index_heading({}, o)}</h2>
            <span class="spec__kana" lang="ja" aria-hidden="true"
                >タイマン</span
            >
        </div>
        <p class="spec__lede">{m.h2h_index_lede({}, o)}</p>
        <ul class="pairs__list">
            {#each pairs as p (pairSlug(p.a, p.b))}
                <li>
                    <a href={hrefOf(pairPath(p.a, p.b), lang)}>
                        <span class="pairs__name"
                            >{plainName(p.a)} vs {plainName(p.b)}</span
                        >
                        <span class="pairs__badge" data-margin={p.margin}
                            >{p.badge}</span
                        >
                    </a>
                </li>
            {/each}
        </ul>
    </section>
{/if}
