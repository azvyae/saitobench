// Where saitobench lives, what the navbar and footer link to. Imported by vite.config.ts too, so it stays
// dependency free. Paths starting with "/" are inside saitobench (prefixed with BASE and the locale);
// full URLs point at azvya.dev or GitHub.

/** saitobench is served at azvya.dev/saitobench (the azvya.dev Worker forwards that path here). */
export const BASE = "/saitobench";

export const ORIGIN = "https://azvya.dev";

const REPO = "https://github.com/azvyae/saitobench";

export const LINKS = {
    azvya: "https://azvya.dev/",
    contract: `${REPO}/blob/main/docs/CONTRACT.md`,
    issues: `${REPO}/issues`,
    privacy: "https://azvya.dev/kebijakan-privasi",
    repo: REPO,
    results: `${REPO}/tree/main/benchmarks`,
    studio: "https://azvya.dev/studio",
    terms: "https://azvya.dev/syarat-ketentuan",
} as const;

export type Lang = "en" | "id";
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

export const COMPARE_PATH = "/compare/";

export const FOOTER_COLUMNS: { title: Text; links: NavLink[] }[] = [
    {
        links: [
            { href: "/", text: { en: "Method", id: "Metode" } },
            {
                href: COMPARE_PATH,
                text: { en: "Compare frameworks", id: "Bandingkan framework" },
            },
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
    {
        links: [
            { href: LINKS.azvya, text: { en: "azvya.dev", id: "azvya.dev" } },
            {
                href: LINKS.studio,
                text: {
                    en: "Studio: web apps built for you",
                    id: "Studio: web dibikinin untukmu",
                },
            },
            {
                href: `${ORIGIN}${BASE}/`,
                text: { en: "saitobench", id: "saitobench" },
            },
        ],
        title: { en: "azvya.dev", id: "azvya.dev" },
    },
    {
        links: [
            {
                href: LINKS.privacy,
                text: { en: "Privacy Policy", id: "Kebijakan Privasi" },
            },
            {
                href: LINKS.terms,
                text: { en: "Terms of Service", id: "Syarat & Ketentuan" },
            },
        ],
        title: { en: "Legal", id: "Legal" },
    },
];

/** Turns a nav href into a real one: inside links get the base and locale, outside links stay as they are. */
export function hrefOf(href: string, lang: Lang): string {
    if (!href.startsWith("/")) return href;
    return `${BASE}${lang === "id" ? "/id" : ""}${href}`;
}

/** The same page in the other language. */
export function switchLocale(pathname: string, to: Lang): string {
    const rest = pathname.startsWith(`${BASE}/id/`)
        ? pathname.slice(`${BASE}/id`.length)
        : pathname.slice(BASE.length);
    return hrefOf(rest || "/", to);
}

export function langOf(pathname: string): Lang {
    return pathname.startsWith(`${BASE}/id/`) || pathname === `${BASE}/id`
        ? "id"
        : "en";
}
