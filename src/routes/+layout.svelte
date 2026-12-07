<script lang="ts">
import "#lib/styles/tokens.css";
import "#lib/styles/saitobench.css";
import "azvya-network/layout.css";
import "#lib/styles/site.css";
import { page } from "$app/state";
import { ADSENSE_CLIENT, hasAnyAdSlot } from "#lib/ads.js";
import Icons from "#lib/components/Icons.svelte";
import SiteFooter from "#lib/components/SiteFooter.svelte";
import SiteNav from "#lib/components/SiteNav.svelte";
import { currentLang, ORIGIN, switchLocale } from "#lib/site.js";

let { children } = $props();

const lang = $derived(currentLang());
</script>

<svelte:head>
    <link
        href="{ORIGIN}{switchLocale(page.url.pathname, "en")}"
        hreflang="en"
        rel="alternate"
    >
    <link
        href="{ORIGIN}{switchLocale(page.url.pathname, "id")}"
        hreflang="id"
        rel="alternate"
    >
    <link
        href="{ORIGIN}{switchLocale(page.url.pathname, "en")}"
        hreflang="x-default"
        rel="alternate"
    >
    <link href="{ORIGIN}{page.url.pathname}" rel="canonical">
    {#if hasAnyAdSlot}
        <script
            async
            crossorigin="anonymous"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADSENSE_CLIENT}"
        ></script>
    {/if}
</svelte:head>

<Icons />
<SiteNav {lang} />
<main id="top">
    {@render children()}
</main>
<SiteFooter {lang} />
