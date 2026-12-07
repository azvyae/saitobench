<script lang="ts">
import { page } from "$app/state";
import { t } from "#lib/i18n/strings.js";
import {
    FOOTER_COLUMNS,
    hrefOf,
    type Lang,
    LINKS,
    switchLocale,
} from "#lib/site.js";

let { lang }: { lang: Lang } = $props();

const year = new Date().getFullYear();
</script>

<footer class="footer">
    <div class="footer__inner">
        <div class="footer__brand">
            <a class="sb-logo" href={hrefOf("/", lang)} aria-label="saitobench">
                <span class="sb-logo__name">saitobench</span>
                <span class="sb-logo__kana" lang="ja">サイトベンチ</span>
            </a>
            <p>{t(lang, "foot.tagline")}</p>
            <p class="footer__by">
                {t(lang, "foot.by")} <a href={LINKS.azvya}>azvya.dev</a>.
                <a href={LINKS.studio}>{t(lang, "foot.studio")}</a>
            </p>
        </div>

        {#each FOOTER_COLUMNS as column (column.title.en)}
            <nav class="footer__column" aria-label={column.title[lang]}>
                <span class="footer__title">{column.title[lang]}</span>
                <ul>
                    {#each column.links as link (link.href)}
                        <li>
                            <a href={hrefOf(link.href, lang)}
                                >{link.text[lang]}</a
                            >
                        </li>
                    {/each}
                </ul>
            </nav>
        {/each}
    </div>

    <div class="footer__base">
        <p>© {year} azvya.dev · {t(lang, "foot.note")}</p>
        <nav class="footer__lang" aria-label="Language">
            <a
                href={switchLocale(page.url.pathname, "en")}
                hreflang="en"
                aria-current={lang === "en" ? "page" : undefined}
                >English</a
            >
            <a
                href={switchLocale(page.url.pathname, "id")}
                hreflang="id"
                aria-current={lang === "id" ? "page" : undefined}
                >Bahasa Indonesia</a
            >
        </nav>
    </div>
</footer>
