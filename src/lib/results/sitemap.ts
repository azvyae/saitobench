// The sitemap of every saitobench page in both languages, with hreflang alternates. Pure, so tests can read it;
// scripts/sitemap.ts writes it to build/saitobench/sitemap.xml after the build.

import { FRAMEWORKS, type Framework } from "#lib/bench/contract.js";
import { pairSlug, pairsOf } from "#lib/results/headtohead.js";

export const SITE_ORIGIN = "https://azvya.dev";
export const SITEMAP_LOCALES = ["en", "id"] as const;

/** Paths inside saitobench (no locale): home, benchmarks, then one head-to-head per pair of measured frameworks. */
export function sitemapPaths(measured: readonly Framework[]): string[] {
    return [
        "/",
        "/benchmarks/",
        ...pairsOf(measured).map(([a, b]) => `/benchmarks/${pairSlug(a, b)}/`),
    ];
}

export const localizedUrl = (path: string, locale: string) =>
    `${SITE_ORIGIN}/${locale}/saitobench${path}`;

const esc = (s: string) => s.replaceAll("&", "&amp;");

export function sitemapXml(
    measuredIds: readonly string[],
    lastmod: string,
): string {
    const measured = FRAMEWORKS.filter((f) => measuredIds.includes(f.id));
    const urls = sitemapPaths(measured).flatMap((path) =>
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
