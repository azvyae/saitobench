<script lang="ts">
import type { Framework } from "#lib/bench/contract.js";

let { fw }: { fw: Framework } = $props();
</script>

<span class="sb-tag"
    ><span class="sb-tag__swatch" data-series={fw.series}></span>{fw.name}</span
>
