<script lang="ts">
import type { Framework } from "#lib/bench/contract.js";
import { niceMax, ticks } from "#lib/components/scale.js";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import { printOnView } from "#lib/motion/print.js";
import { m } from "#lib/paraglide/messages.js";
import type { Lang } from "#lib/site.js";

interface Row {
    fw: Framework;
    p50: number;
    p90: number;
    p99: number;
}

let {
    id,
    lang,
    title,
    unit,
    rows,
    format,
}: {
    id: string;
    lang: Lang;
    title: string;
    unit: string;
    rows: Row[];
    format: (v: number) => string;
} = $props();

// Headroom past the slowest p99 so its numbers fit beside the whisker.
const max = $derived(niceMax(Math.max(0, ...rows.map((r) => r.p99)) * 1.25));
const pct = (v: number) => `${(v / max) * 100}%`;
</script>

<figure
    class="sb-chart"
    data-chart
    {id}
    aria-labelledby="{id}-title"
    {@attach printOnView}
>
    <figcaption class="sb-chart__head">
        <span class="sb-chart__title" id="{id}-title">{title}</span>
        <span class="sb-chart__unit">{unit}</span>
        <span class="sb-chart__better"
            >{m.chart_latency_better({}, { locale: lang })}</span
        >
    </figcaption>
    <ol class="sb-chart__rows">
        {#each rows as row, i (row.fw.id)}
            <li class="sb-row">
                <FrameworkTag fw={row.fw} />
                <div
                    class="sb-lat"
                    data-anchor={row.fw.id}
                    style:--p50={pct(row.p50)}
                    style:--p90={pct(row.p90)}
                    style:--p99={pct(row.p99)}
                >
                    <span class="sb-lat__span" style:--i={i}></span>
                    <span class="sb-lat__whisker" style:--i={i + 1}></span>
                    <span class="sb-lat__dot" style:--i={i}></span>
                    <span class="sb-lat__nums" style:--i={i + 2}
                        >{format(row.p50)} / {format(row.p90)} /
                        <b>{format(row.p99)}</b> ms</span
                    >
                </div>
            </li>
        {/each}
    </ol>
    <div class="sb-axis" aria-hidden="true">
        <span></span>
        <div class="sb-axis__ticks">
            {#each ticks(max) as tick, i (i)}
                <span>{format(tick)}</span>
            {/each}
        </div>
    </div>
</figure>
