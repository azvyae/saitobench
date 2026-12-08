<script lang="ts">
import { type Menu, NetworkHeader } from "azvya-network";
import { FRAMEWORKS, plainName } from "#lib/bench/contract.js";
import { pairPath } from "#lib/results/headtohead.js";
import { t } from "#lib/i18n/strings.js";
import {
    BENCHMARKS_PATH,
    hrefOf,
    type Lang,
    NAV_MENUS,
    type NavMenu,
    popularPairs,
} from "#lib/site.js";

let { lang }: { lang: Lang } = $props();

// The framework menu is built from the suite, so a new framework shows up here without editing the nav. Left: each
// framework's benchmarks; right: the popular head-to-heads.
const frameworkMenu: NavMenu = {
    columns: [
        {
            links: FRAMEWORKS.map((f) => ({
                href: `${BENCHMARKS_PATH}?f=${f.id}`,
                text: { en: f.name, id: f.name },
            })),
            title: { en: "Benchmarks", id: "Benchmark" },
        },
        {
            links: popularPairs().map(([a, b]) => ({
                href: pairPath(a, b),
                text: {
                    en: `${plainName(a)} vs ${plainName(b)}`,
                    id: `${plainName(a)} vs ${plainName(b)}`,
                },
            })),
            title: { en: "Popular head-to-heads", id: "Head-to-head populer" },
        },
    ],
    featured: {
        body: {
            en: "Every framework on every route, plus a head-to-head page for each pair with the verdict written out.",
            id: "Semua framework di semua rute, plus halaman head-to-head untuk tiap pasangan lengkap dengan kesimpulannya.",
        },
        href: BENCHMARKS_PATH,
        title: { en: "Benchmarks", id: "Benchmark" },
    },
    id: "frameworks",
    label: { en: "Frameworks", id: "Framework" },
};

/** saitobench's menus in the page's language, in the shape the shared azvya.dev header takes. */
const menus: Menu[] = $derived(
    [NAV_MENUS[0], frameworkMenu, ...NAV_MENUS.slice(1)].map((menu) => ({
        columns: menu.columns.map((column, i) => ({
            id: `${menu.id}-${i}`,
            links: column.links.map((link) => ({
                href: hrefOf(link.href, lang),
                label: link.text[lang],
            })),
            title: column.title[lang],
        })),
        featured: {
            body: menu.featured.body[lang],
            href: hrefOf(menu.featured.href, lang),
            title: menu.featured.title[lang],
        },
        id: menu.id,
        label: menu.label[lang],
    })),
);
</script>

<NetworkHeader current="saitobench" {lang} {menus}>
    {#snippet logo()}
        <a
            class="sb-logo nav__logo"
            href={hrefOf("/", lang)}
            aria-label="saitobench"
        >
            <span class="sb-logo__name">saitobench</span>
            <span class="sb-logo__kana" lang="ja">サイトベンチ</span>
        </a>
    {/snippet}
    {#snippet end()}
        <a
            class="sb-button sb-button--red nav__cta"
            href={hrefOf(BENCHMARKS_PATH, lang)}
            >{t(lang, "nav.compare")}</a
        >
    {/snippet}
</NetworkHeader>
