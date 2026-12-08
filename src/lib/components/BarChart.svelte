<script lang="ts">
import type { Framework } from "#lib/bench/contract.js";
import { niceMax, ticks } from "#lib/components/scale.js";
import FrameworkTag from "#lib/components/FrameworkTag.svelte";
import { m } from "#lib/paraglide/messages.js";
import type { Lang } from "#lib/site.js";
import { barWidths, flipBars, printOnView } from "#lib/motion/print.js";

interface Row {
    fw: Framework;
    value: number;
}

let {
    better,
    id,
    lang,
    title,
    unit,
    rows,
    srUnit,
    format,
}: {
    /** Which way wins: the best bar prints solid red and the caption says so. */
    better: "higher" | "lower";
    id: string;
    lang: Lang;
    title: string;
    unit: string;
    rows: Row[];
    /** Spoken after each value, e.g. "requests per second". */
    srUnit: string;
    format: (v: number) => string;
} = $props();

// The best value prints solid red (highest or lowest, by `better`); every other bar is red hatch. A zero is a
// missing measurement, never the best.
const measuredValues = $derived(rows.map((r) => r.value).filter((v) => v > 0));
const top = $derived(
    measuredValues.length === 0
        ? Number.NaN
        : better === "higher"
          ? Math.max(...measuredValues)
          : Math.min(...measuredValues),
);
const hint = $derived(
    better === "higher"
        ? m.chart_better_higher({}, { locale: lang })
        : m.chart_better_lower({}, { locale: lang }),
);
const max = $derived(niceMax(Math.max(0, ...rows.map((r) => r.value))));

let list: HTMLOListElement | undefined = $state();
let before = new Map<string, number>();

$effect.pre(() => {
    void rows;
    if (list) before = barWidths(list);
});

$effect(() => {
    void rows;
    if (list) flipBars(list, before);
});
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
        <span class="sb-chart__better">{hint}</span>
    </figcaption>
    <ol class="sb-chart__rows" bind:this={list}>
        {#each rows as row, i (row.fw.id)}
            <li class="sb-row" style:--i={i}>
                <FrameworkTag fw={row.fw} />
                <div class="sb-track" data-anchor={row.fw.id}>
                    <div
                        class="sb-bar"
                        class:sb-bar--top={row.value === top}
                        data-id={row.fw.id}
                        style:--v="{(row.value / max) * 100}%"
                    ></div>
                    <span class="sb-bar__value"
                        >{format(row.value)}<span class="sb-visually-hidden">
                            {srUnit}</span
                        ></span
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
