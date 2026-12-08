// The sitemap of every saitobench page in both languages, with hreflang alternates. Pure, so tests can read it;
// scripts/sitemap.ts writes it to build/saitobench/sitemap.xml after the build.

import { FRAMEWORKS, type Framework } from "#lib/bench/contract";
import { PRIVACY_EFFECTIVE } from "#lib/i18n/privacy";
import { pairPath, pairsOf } from "#lib/results/headtohead";

export const SITE_ORIGIN = "https://azvya.dev";
export const SITEMAP_LOCALES = ["en", "id"] as const;

/**
 * Paths inside saitobench (no locale): home, benchmarks, the privacy policy, then one head-to-head per pair of
 * measured frameworks.
 */
export function sitemapPaths(measured: readonly Framework[]): string[] {
    return [
        "/",
        "/benchmarks/",
        "/privacy/",
        ...pairsOf(measured).map(([a, b]) => pairPath(a, b)),
    ];
}

export const localizedUrl = (path: string, locale: string) =>
    `${SITE_ORIGIN}/${locale}/saitobench${path}`;

const esc = (s: string) => s.replaceAll("&", "&amp;");

/**
 * The sitemap XML. `runs` maps each measured framework id to the day its result was run (YYYY-MM-DD): a pair's
 * page changes when either side is rerun, home and benchmarks when any is, so each page's lastmod is the latest
 * run it shows. The privacy policy changes on its own date.
 */
export function sitemapXml(runs: Readonly<Record<string, string>>): string {
    const measured = FRAMEWORKS.filter((f) => f.id in runs);
    const latest = (ids: string[]) =>
        ids
            .map((id) => runs[id] ?? "")
            .sort()
            .at(-1) ?? "";
    const all = latest(measured.map((f) => f.id));
    const pages = [
        { lastmod: all, path: "/" },
        { lastmod: all, path: "/benchmarks/" },
        { lastmod: PRIVACY_EFFECTIVE, path: "/privacy/" },
        ...pairsOf(measured).map(([a, b]) => ({
            lastmod: latest([a.id, b.id]),
            path: pairPath(a, b),
        })),
    ];
    const urls = pages.flatMap(({ lastmod, path }) =>
        SITEMAP_LOCALES.map((locale) => {
            const alternates = [
                ...SITEMAP_LOCALES.map(
                    (l) =>
                        `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(localizedUrl(path, l))}"/>`,
                ),
                `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(localizedUrl(path, "en"))}"/>`,
            ];
            return [
                "  <url>",
                `    <loc>${esc(localizedUrl(path, locale))}</loc>`,
                `    <lastmod>${lastmod}</lastmod>`,
                ...alternates,
                "  </url>",
            ].join("\n");
        }),
    );
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        ...urls,
        "</urlset>",
        "",
    ].join("\n");
}
