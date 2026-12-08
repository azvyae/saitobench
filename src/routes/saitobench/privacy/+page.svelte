<script lang="ts">
import Seo from "#lib/components/Seo.svelte";
import { PRIVACY, PRIVACY_EFFECTIVE } from "#lib/i18n/privacy";
import { currentLang, hrefOf } from "#lib/site";

const lang = $derived(currentLang());
const copy = $derived(PRIVACY[lang]);
const date = $derived(
    new Date(`${PRIVACY_EFFECTIVE}T00:00:00Z`).toLocaleDateString(
        lang === "id" ? "id-ID" : "en-GB",
        { day: "numeric", month: "long", timeZone: "UTC", year: "numeric" },
    ),
);
</script>

<Seo
    description={copy.description}
    imageAlt="saitobench: {copy.title}"
    {lang}
    ogKey="privacy"
    path={hrefOf("/privacy/", lang)}
    title={copy.seoTitle}
/>

<section class="hero sb-gridpaper" aria-labelledby="privacy-title">
    <div class="hero__inner">
        <p class="sb-kana hero__kana" lang="ja" aria-hidden="true">
            プライバシー
        </p>
        <div class="hero__body">
            <h1 id="privacy-title">{copy.title}</h1>
            <p class="hero__lede sb-textbox">{copy.intro}</p>
            <p class="privacy-date">
                {copy.effective}
                <time datetime={PRIVACY_EFFECTIVE}>{date}</time>
            </p>
        </div>
    </div>
</section>

<div class="page privacy">
    {#each copy.sections as section (section.title)}
        <section class="spec">
            <div class="spec__head"><h2>{section.title}</h2></div>
            {#each section.body as block, i (i)}
                {#if Array.isArray(block)}
                    <ul class="spec__lede">
                        {#each block as item (item)}
                            <li>{item}</li>
                        {/each}
                    </ul>
                {:else}
                    <p class="spec__lede">{block}</p>
                {/if}
            {/each}
        </section>
    {/each}
</div>

<style>
.privacy-date {
    font-family: var(--sb-font-data);
    font-size: var(--sb-text-sm);
}

.privacy ul {
    display: grid;
    gap: var(--sb-space-3);
    padding-left: 1.25em;
    list-style: square;
}
</style>
