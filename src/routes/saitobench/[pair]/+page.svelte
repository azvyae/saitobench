<script lang="ts">
import HeadToHead from "#lib/components/HeadToHead.svelte";
import { currentLang } from "#lib/site";

let { data } = $props();
</script>

<HeadToHead {...data} lang={currentLang()} />
