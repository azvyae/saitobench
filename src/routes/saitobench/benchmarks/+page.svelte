<script lang="ts">
import Compare from "#lib/components/Compare.svelte";
import PairIndex from "#lib/components/PairIndex.svelte";
import { currentLang } from "#lib/site.js";

let { data } = $props();
const lang = $derived(currentLang());
</script>

<Compare {lang} results={data.results} />
<div class="page pairs-page"><PairIndex {lang} results={data.results} /></div>
