<script lang="ts">
import GuidesHub from "#lib/components/GuidesHub.svelte";
import { currentLang } from "#lib/site";
</script>

<GuidesHub lang={currentLang()} />
