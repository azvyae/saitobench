<script lang="ts">
import Guide from "#lib/components/Guide.svelte";
import { topicOf } from "#lib/results/guides";
import { currentLang } from "#lib/site";

let { data } = $props();

const topic = $derived(topicOf(data.slug));
</script>

{#if topic}
    <Guide lang={currentLang()} results={data.results} {topic} />
{/if}
