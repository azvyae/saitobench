import { describe, expect, test } from "bun:test";
import { ORIGIN as NETWORK_ORIGIN, products } from "azvya-network/data";
import { SITE_ORIGIN } from "#lib/results/sitemap";
import { AZVYA_ORIGIN, hrefOf, ORIGIN, switchLocale } from "#lib/site";

describe("Saitobench's own address", () => {
    test("the origin is the one the azvya.dev network lists for Saitobench", () => {
        expect(products.find((p) => p.id === "saitobench")?.origin).toBe(
            ORIGIN,
        );
        expect(ORIGIN).toBe("https://saitobench.azvya.dev");
        expect(SITE_ORIGIN).toBe(ORIGIN);
        expect(AZVYA_ORIGIN).toBe(NETWORK_ORIGIN);
    });

    test("Indonesian pages carry no prefix, English pages sit under /en", () => {
        expect(hrefOf("/", "id")).toBe("/");
        expect(hrefOf("/", "en")).toBe("/en/");
        expect(hrefOf("/benchmarks/", "id")).toBe("/benchmarks/");
        expect(hrefOf("/benchmarks/", "en")).toBe("/en/benchmarks/");
        expect(hrefOf("/#setup", "en")).toBe("/en/#setup");
        expect(hrefOf("/benchmarks/?f=nextjs", "en")).toBe(
            "/en/benchmarks/?f=nextjs",
        );
        expect(hrefOf("/sveltekit-node-vs-nextjs/", "en")).toBe(
            "/en/sveltekit-node-vs-nextjs/",
        );
    });

    test("no link keeps the old /saitobench segment, and outside links stay as they are", () => {
        for (const lang of ["en", "id"] as const)
            for (const path of ["/", "/guides/", "/privacy/"])
                expect(hrefOf(path, lang)).not.toContain("saitobench");
        expect(hrefOf("https://github.com/azvyae/saitobench", "en")).toBe(
            "https://github.com/azvyae/saitobench",
        );
    });

    test("the language switch keeps the page", () => {
        expect(switchLocale("/guides/bun-vs-node/", "en")).toBe(
            "/en/guides/bun-vs-node/",
        );
        expect(switchLocale("/en/guides/bun-vs-node/", "id")).toBe(
            "/guides/bun-vs-node/",
        );
        expect(switchLocale("/en/", "id")).toBe("/");
        expect(switchLocale("/", "en")).toBe("/en/");
    });

    test("the network's footer links to this site's privacy policy by its own path", () => {
        const legal = products.find((p) => p.id === "saitobench")?.legal ?? [];
        expect(legal.map((link) => link.href)).toEqual([
            { en: hrefOf("/privacy/", "en"), id: hrefOf("/privacy/", "id") },
        ]);
    });
});
