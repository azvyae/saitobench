<script lang="ts">
import { dev } from "$app/env";
import { AD_SLOTS, ADSENSE_CLIENT, type AdSlotName } from "#lib/ads.js";
import type { Lang } from "#lib/i18n/strings.js";

let { name, lang }: { name: AdSlotName; lang: Lang } = $props();

const slot = $derived(AD_SLOTS[name]);
const label = $derived(lang === "id" ? "Iklan" : "Advertisement");

// Ask AdSense to fill this unit once it is in the page.
function fill() {
    window.adsbygoogle = window.adsbygoogle ?? [];
    window.adsbygoogle.push({});
}
</script>

{#if slot}
    <aside class="ad" aria-label={label}>
        <span class="ad__label">{label}</span>
        <ins
            class="adsbygoogle ad__unit"
            data-ad-client={ADSENSE_CLIENT}
            data-ad-format="auto"
            data-ad-slot={slot}
            data-full-width-responsive="true"
            {@attach fill}
        ></ins>
    </aside>
{:else if dev}
    <aside class="ad ad--placeholder" aria-label={label}>
        <span class="ad__label">{label} · {name}</span>
        <div class="ad__unit"></div>
    </aside>
{/if}
