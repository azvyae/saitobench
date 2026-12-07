<script lang="ts">
import { afterNavigate } from "$app/navigation";
import { page } from "$app/state";
import { FRAMEWORKS } from "#lib/bench/contract.js";
import { t } from "#lib/i18n/strings.js";
import {
    COMPARE_PATH,
    hrefOf,
    type Lang,
    NAV_MENUS,
    type NavMenu,
    switchLocale,
} from "#lib/site.js";

let { lang }: { lang: Lang } = $props();

// The framework menu is built from the suite, so a new framework shows up here without editing the nav.
const CHUNK = 6;
const frameworkMenu: NavMenu = $derived({
    columns: Array.from(
        { length: Math.ceil(FRAMEWORKS.length / CHUNK) },
        (_, i) => ({
            links: FRAMEWORKS.slice(i * CHUNK, (i + 1) * CHUNK).map((f) => ({
                href: `${COMPARE_PATH}?f=${f.id}`,
                text: { en: f.name, id: f.name },
            })),
            title:
                i === 0
                    ? { en: "In the suite", id: "Di suite ini" }
                    : { en: "More", id: "Lainnya" },
        }),
    ),
    featured: {
        body: {
            en: "Pick two or more frameworks and see their throughput, latency, CPU and memory side by side.",
            id: "Pilih dua framework atau lebih, lalu lihat throughput, latensi, CPU, dan memorinya berdampingan.",
        },
        href: COMPARE_PATH,
        title: { en: "Compare frameworks", id: "Bandingkan framework" },
    },
    id: "frameworks",
    label: { en: "Frameworks", id: "Framework" },
});
const menus = $derived([NAV_MENUS[0], frameworkMenu, ...NAV_MENUS.slice(1)]);

let open = $state<string | null>(null);
let mobileOpen = $state(false);
let nav: HTMLElement | undefined = $state();

afterNavigate(() => {
    open = null;
    mobileOpen = false;
});

function onWindowClick(e: MouseEvent) {
    if (nav && !nav.contains(e.target as Node)) open = null;
}

function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") {
        open = null;
        mobileOpen = false;
    }
}

// Mouse users get hover menus; touch and keyboard use the buttons.
// A hover opens the menu just before the click lands, so a click right after a hover keeps it open.
let hoveredAt = 0;

function hoverOpen(e: PointerEvent, id: string) {
    if (e.pointerType !== "mouse" || open === id) return;
    open = id;
    hoveredAt = performance.now();
}

function toggle(id: string) {
    const justHovered = performance.now() - hoveredAt < 500;
    open = open === id && !justHovered ? null : id;
}

function hoverClose(e: PointerEvent) {
    if (e.pointerType === "mouse") open = null;
}
</script>

<svelte:window onclick={onWindowClick} onkeydown={onKey} />

<header class="nav" bind:this={nav}>
    <div class="nav__bar">
        <a
            class="sb-logo nav__logo"
            href={hrefOf("/", lang)}
            aria-label="saitobench"
        >
            <span class="sb-logo__name">saitobench</span>
            <span class="sb-logo__kana" lang="ja">サイトベンチ</span>
        </a>

        <nav class="nav__menus" aria-label="Main" onpointerleave={hoverClose}>
            <ul>
                {#each menus as menu (menu.id)}
                    <li onpointerenter={(e) => hoverOpen(e, menu.id)}>
                        <button
                            aria-controls="menu-{menu.id}"
                            aria-expanded={open === menu.id}
                            class="nav__trigger"
                            onclick={() => toggle(menu.id)}
                            type="button"
                        >
                            {menu.label[lang]}
                            <svg aria-hidden="true" viewBox="0 0 12 12">
                                <path d="M2 4.5l4 4 4-4" />
                            </svg>
                        </button>
                        <div
                            class="nav__panel"
                            hidden={open !== menu.id}
                            id="menu-{menu.id}"
                        >
                            <a
                                class="nav__featured"
                                href={hrefOf(menu.featured.href, lang)}
                            >
                                <span class="nav__featured-title"
                                    >{menu.featured.title[lang]}</span
                                >
                                <span class="nav__featured-body"
                                    >{menu.featured.body[lang]}</span
                                >
                            </a>
                            {#each menu.columns as column (column.title.en)}
                                <div class="nav__column">
                                    <span class="nav__column-title"
                                        >{column.title[lang]}</span
                                    >
                                    <ul>
                                        {#each column.links as link (link.href)}
                                            <li>
                                                <a
                                                    href={hrefOf(
                                                        link.href,
                                                        lang,
                                                    )}
                                                    >{link.text[lang]}</a
                                                >
                                            </li>
                                        {/each}
                                    </ul>
                                </div>
                            {/each}
                        </div>
                    </li>
                {/each}
            </ul>
        </nav>

        <div class="nav__end">
            <nav class="sb-seg sb-seg--ink locale" aria-label="Language">
                <a
                    href={switchLocale(page.url.pathname, "en")}
                    hreflang="en"
                    aria-current={lang === "en" ? "page" : undefined}
                    >EN</a
                >
                <a
                    href={switchLocale(page.url.pathname, "id")}
                    hreflang="id"
                    aria-current={lang === "id" ? "page" : undefined}
                    >ID</a
                >
            </nav>
            <a
                class="sb-button sb-button--red nav__cta"
                href={hrefOf(COMPARE_PATH, lang)}
                >{t(lang, "nav.compare")}</a
            >
            <button
                aria-controls="nav-mobile"
                aria-expanded={mobileOpen}
                aria-label={t(lang, "nav.menu")}
                class="nav__toggle"
                onclick={() => (mobileOpen = !mobileOpen)}
                type="button"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path
                        d={mobileOpen
                            ? "M6 6l12 12M18 6L6 18"
                            : "M4 7h16M4 12h16M4 17h16"}
                    />
                </svg>
            </button>
        </div>
    </div>

    <div class="nav__mobile" hidden={!mobileOpen} id="nav-mobile">
        {#each menus as menu (menu.id)}
            <details>
                <summary>{menu.label[lang]}</summary>
                <a
                    class="nav__featured"
                    href={hrefOf(menu.featured.href, lang)}
                >
                    <span class="nav__featured-title"
                        >{menu.featured.title[lang]}</span
                    >
                    <span class="nav__featured-body"
                        >{menu.featured.body[lang]}</span
                    >
                </a>
                {#each menu.columns as column (column.title.en)}
                    <ul>
                        {#each column.links as link (link.href)}
                            <li>
                                <a href={hrefOf(link.href, lang)}
                                    >{link.text[lang]}</a
                                >
                            </li>
                        {/each}
                    </ul>
                {/each}
            </details>
        {/each}
        <nav class="sb-seg sb-seg--ink locale" aria-label="Language">
            <a
                href={switchLocale(page.url.pathname, "en")}
                hreflang="en"
                aria-current={lang === "en" ? "page" : undefined}
                >EN</a
            >
            <a
                href={switchLocale(page.url.pathname, "id")}
                hreflang="id"
                aria-current={lang === "id" ? "page" : undefined}
                >ID</a
            >
        </nav>
    </div>
</header>
