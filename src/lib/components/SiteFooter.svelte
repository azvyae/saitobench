<script lang="ts">
import { rememberLocale } from "azvya-network/locale";
import { page } from "$app/state";
import {
    homeLink,
    type MenuColumn,
    NetworkFooter,
    productLinks,
} from "azvya-network";
import { t } from "#lib/i18n/strings";
import {
    FOOTER_COLUMNS,
    hrefOf,
    type Lang,
    LINKS,
    switchLocale,
} from "#lib/site";

let { lang }: { lang: Lang } = $props();

// Saitobench's own columns; the shared azvya.dev footer adds Products, Contact and Legal after them.
const columns: MenuColumn[] = $derived(
    FOOTER_COLUMNS.map((column) => ({
        id: column.id,
        links: column.links.map((link) => ({
            href: hrefOf(link.href, lang),
            label: link.text[lang],
        })),
        title: column.title[lang],
    })),
);

// The credit line links to two other websites: azvya.dev and Dot Dev Studio, each on its own address.
const azvya = $derived(homeLink({ lang }).href);
const studio = $derived(
    productLinks({ lang }).find((p) => p.id === "studio")?.href,
);
</script>

<NetworkFooter {columns} current="saitobench" {lang}>
    {#snippet brand()}
        <a class="sb-logo" href={hrefOf("/", lang)} aria-label="Saitobench">
            <span class="sb-logo__name">saitobench</span>
            <span class="sb-logo__kana" lang="ja">サイトベンチ</span>
        </a>
        <p>{t(lang, "foot.tagline")}</p>
        <p class="footer__by">
            {t(lang, "foot.by")}
            <a data-sveltekit-reload href={azvya}>Azvya.dev</a>.
            <a data-sveltekit-reload href={studio}>{t(lang, "foot.studio")}</a>
        </p>
    {/snippet}
    {#snippet base()}
        <p>{t(lang, "foot.note")}</p>
        <nav class="footer__lang" aria-label="Language">
            <a
                href={switchLocale(page.url.pathname, "en")}
                data-sveltekit-reload
                onclick={() => rememberLocale("en")}
                hreflang="en"
                aria-current={lang === "en" ? "page" : undefined}
                >English</a
            >
            <a
                href={switchLocale(page.url.pathname, "id")}
                data-sveltekit-reload
                onclick={() => rememberLocale("id")}
                hreflang="id"
                aria-current={lang === "id" ? "page" : undefined}
                >Bahasa Indonesia</a
            >
        </nav>
    {/snippet}
</NetworkFooter>
