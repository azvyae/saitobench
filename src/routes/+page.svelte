<script lang="ts">
import Results from "#lib/components/Results.svelte";

let { data } = $props();
</script>

<Results lang="en" results={data.results} />
