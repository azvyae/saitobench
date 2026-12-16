<script lang="ts">
import Home from "#lib/components/Home.svelte";
import { currentLang } from "#lib/site";
</script>

<Home lang={currentLang()} />
