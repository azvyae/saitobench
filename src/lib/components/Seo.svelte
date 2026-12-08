<script lang="ts">
// Everything a page puts in <head> for search engines and link previews: title, description, canonical,
// language alternates, Open Graph and Twitter cards. The card image is drawn by `bun run og`.
import { ogImageUrl } from "#lib/results/og.js";
import { type Lang, ORIGIN, switchLocale } from "#lib/site.js";

let {
    description,
    imageAlt,
    lang,
    ogKey,
    path,
    title,
    type = "website",
}: {
    description: string;
    imageAlt: string;
    lang: Lang;
    /** The card's file name: "home", "benchmarks" or a pair slug. */
    ogKey: string;
    /** The page's own localized path, "/en/saitobench/benchmarks/". */
    path: string;
    title: string;
    type?: "website" | "article";
} = $props();

const OG_LOCALE: Record<Lang, string> = { en: "en_US", id: "id_ID" };
const other = $derived<Lang>(lang === "en" ? "id" : "en");
const image = $derived(ogImageUrl(lang, ogKey));
const url = $derived(`${ORIGIN}${path}`);
</script>

<svelte:head>
    <title>{title}</title>
    <meta content={description} name="description">
    <link href={url} rel="canonical">
    <link
        href="{ORIGIN}{switchLocale(path, "en")}"
        hreflang="en"
        rel="alternate"
    >
    <link
        href="{ORIGIN}{switchLocale(path, "id")}"
        hreflang="id"
        rel="alternate"
    >
    <link
        href="{ORIGIN}{switchLocale(path, "en")}"
        hreflang="x-default"
        rel="alternate"
    >
    <meta content="saitobench" property="og:site_name">
    <meta content={type} property="og:type">
    <meta content={url} property="og:url">
    <meta content={title} property="og:title">
    <meta content={description} property="og:description">
    <meta content={OG_LOCALE[lang]} property="og:locale">
    <meta content={OG_LOCALE[other]} property="og:locale:alternate">
    <meta content={image} property="og:image">
    <meta content="image/png" property="og:image:type">
    <meta content="1200" property="og:image:width">
    <meta content="630" property="og:image:height">
    <meta content={imageAlt} property="og:image:alt">
    <meta content="summary_large_image" name="twitter:card">
    <meta content={title} name="twitter:title">
    <meta content={description} name="twitter:description">
    <meta content={image} name="twitter:image">
    <meta content={imageAlt} name="twitter:image:alt">
</svelte:head>
