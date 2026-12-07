<script lang="ts">
import Results from "#lib/components/Results.svelte";

let { data } = $props();
</script>

<Results lang="id" results={data.results} />
