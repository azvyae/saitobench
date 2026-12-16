// Where Saitobench lives, what the navbar and footer link to. Paths starting with "/" are inside Saitobench and
// get the locale prefix (/en/… in English, none in Indonesian) from Paraglide; full URLs point at azvya.dev or GitHub.

import { type Framework, frameworkOf } from "#lib/bench/contract";
import {
    deLocalizeHref,
    getLocale,
    type Locale,
    localizeHref,
} from "#lib/paraglide/runtime.js";

/** Saitobench's own address: Indonesian pages at /, English pages under /en. */
export const ORIGIN = "https://saitobench.azvya.dev";

/** Azvya Erstevan's personal site, which lists every product: the publisher in structured data, the footer's credit. */
export const AZVYA_ORIGIN = "https://azvya.dev";

const REPO = "https://github.com/azvyae/saitobench";

export const LINKS = {
    contract: `${REPO}/blob/main/docs/CONTRACT.md`,
    issues: `${REPO}/issues`,
    repo: REPO,
    results: `${REPO}/tree/main/benchmarks`,
} as const;

export type Lang = Locale;
type Text = Record<Lang, string>;

export interface NavLink {
    href: string;
    text: Text;
}

export interface NavMenu {
    id: string;
    label: Text;
    /** The large card on the left of the open menu. */
    featured: { href: string; title: Text; body: Text };
    columns: { title: Text; links: NavLink[] }[];
}

/** Centre menus of the navbar. Framework links are added per page from the suite. */
export const NAV_MENUS: NavMenu[] = [
    {
        columns: [
            {
                links: [
                    {
                        href: "/#setup",
                        text: { en: "The test box", id: "Mesin uji" },
                    },
                    {
                        href: "/#routes",
                        text: { en: "Three routes", id: "Tiga rute" },
                    },
                    {
                        href: "/#metrics",
                        text: {
                            en: "Reading the numbers",
                            id: "Cara membaca angka",
                        },
                    },
                ],
                title: { en: "How it works", id: "Cara kerjanya" },
            },
            {
                links: [
                    {
                        href: "/#concurrency",
                        text: {
                            en: "Concurrency levels",
                            id: "Level konkurensi",
                        },
                    },
                    {
                        href: "/#client",
                        text: { en: "Browser cost", id: "Beban di browser" },
                    },
                    {
                        href: "/#limits",
                        text: {
                            en: "What it can't tell you",
                            id: "Yang tidak terukur",
                        },
                    },
                ],
                title: { en: "Fine print", id: "Catatan" },
            },
        ],
        featured: {
            body: {
                en: "Same caps, same load generator, same three routes. Read how every number is made before you trust it.",
                id: "Batas yang sama, generator beban yang sama, tiga rute yang sama. Baca cara tiap angka dibuat sebelum kamu percaya.",
            },
            href: "/",
            title: { en: "The method", id: "Metodenya" },
        },
        id: "method",
        label: { en: "Method", id: "Metode" },
    },
    {
        columns: [
            {
                links: [
                    {
                        href: LINKS.contract,
                        text: {
                            en: "Framework contract",
                            id: "Kontrak framework",
                        },
                    },
                    {
                        href: LINKS.results,
                        text: {
                            en: "Raw result files",
                            id: "File hasil mentah",
                        },
                    },
                ],
                title: { en: "Add a framework", id: "Tambah framework" },
            },
            {
                links: [
                    {
                        href: LINKS.issues,
                        text: { en: "Report an issue", id: "Laporkan masalah" },
                    },
                    {
                        href: LINKS.repo,
                        text: { en: "Source on GitHub", id: "Kode di GitHub" },
                    },
                ],
                title: { en: "Help out", id: "Bantu" },
            },
        ],
        featured: {
            body: {
                en: "Every result is a markdown file in the repo. Rerun a framework on a newer version and send a pull request.",
                id: "Tiap hasil adalah file markdown di repo. Jalankan ulang framework di versi terbaru, lalu kirim pull request.",
            },
            href: LINKS.repo,
            title: { en: "Contribute", id: "Kontribusi" },
        },
        id: "contribute",
        label: { en: "Contribute", id: "Kontribusi" },
    },
];

/**
 * The head-to-heads the navbar lists, picked by hand: the matchups people search for (the big meta-frameworks
 * against each other, a runtime swap, one language family). Each pair is in suite order, as its page address is.
 */
export const POPULAR_PAIRS = [
    ["sveltekit-node", "nextjs"],
    ["tanstack-start", "nextjs"],
    ["tanstack-start", "sveltekit-node"],
    ["sveltekit-node", "sveltekit-bun"],
    ["laravel-php", "nextjs"],
    ["laravel-php", "laravel-go"],
] as const;

export function popularPairs(): [Framework, Framework][] {
    return POPULAR_PAIRS.flatMap(([a, b]) => {
        const fa = frameworkOf(a);
        const fb = frameworkOf(b);
        return fa && fb ? [[fa, fb] as [Framework, Framework]] : [];
    });
}

/** The benchmarks page: every framework, every route, and the list of head-to-head pages. */
export const BENCHMARKS_PATH = "/benchmarks/";

/** saitobench's own footer columns; the shared azvya.dev footer adds Products, Contact and Legal after them. */
export const FOOTER_COLUMNS: { id: string; title: Text; links: NavLink[] }[] = [
    {
        id: "benchmark",
        links: [
            { href: "/", text: { en: "Method", id: "Metode" } },
            {
                href: BENCHMARKS_PATH,
                text: { en: "Benchmarks", id: "Benchmark" },
            },
            { href: "/guides/", text: { en: "Guides", id: "Panduan" } },
            {
                href: "/#metrics",
                text: { en: "Reading the numbers", id: "Cara membaca angka" },
            },
            {
                href: "/#limits",
                text: {
                    en: "What it can't tell you",
                    id: "Yang tidak terukur",
                },
            },
        ],
        title: { en: "Benchmark", id: "Benchmark" },
    },
    {
        id: "open-source",
        links: [
            { href: LINKS.repo, text: { en: "GitHub", id: "GitHub" } },
            {
                href: LINKS.contract,
                text: { en: "Framework contract", id: "Kontrak framework" },
            },
            {
                href: LINKS.results,
                text: { en: "Raw result files", id: "File hasil mentah" },
            },
            {
                href: LINKS.issues,
                text: { en: "Report an issue", id: "Laporkan masalah" },
            },
        ],
        title: { en: "Open source", id: "Open source" },
    },
];

/** Turns a nav href into a real one: inside links get the locale prefix, outside links stay as they are. */
export function hrefOf(href: string, lang: Lang): string {
    if (!href.startsWith("/")) return href;
    return localizeHref(href, { locale: lang });
}

/** The same page in the other language. */
export function switchLocale(pathname: string, to: Lang): string {
    return localizeHref(deLocalizeHref(pathname), { locale: to });
}

/** The locale of the page being rendered. */
export function currentLang(): Lang {
    return getLocale();
}
