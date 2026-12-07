<script lang="ts">
import Compare from "#lib/components/Compare.svelte";

let { data } = $props();
</script>

<Compare lang="id" results={data.results} />
