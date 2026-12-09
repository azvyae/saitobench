// Paraglide options, shared by vite.config.ts and scripts/paraglide.ts (which compiles the messages before
// svelte-check and the unit tests run, outside Vite).
//
// Indonesian pages carry no language prefix and English pages live under /en: /saitobench/… and
// /en/saitobench/…, as on every azvya.dev product. Routes are written once under src/routes/saitobench; the
// reroute hook (src/hooks.ts) maps the English address onto them. Old /id/saitobench/… addresses are sent for
// good to the bare ones by the azvya.dev Worker.
//
// The language cookie is the one every azvya.dev product shares (LOCALE_COOKIE in azvya-network/locale):
// picking a language here also picks it on azvya.dev, and the reverse. It is spelled out because Vite loads
// this file under Node, which can't import TypeScript from node_modules; tests/unit/og.test.ts keeps it equal.
//
// The strategy leaves the cookie out: Paraglide's runtime writes its strategy's cookie on the first message
// it renders, so merely opening a page would pick a language. The server reads the cookie (azvya-network)
// and only the footer's language links write it (rememberLocale).
export const PARAGLIDE = {
    cookieName: "AZVYA_LOCALE",
    emitTsDeclarations: true,
    outdir: "./src/lib/paraglide",
    project: "./project.inlang",
    strategy: ["url", "baseLocale"],
    trailingSlash: "always",
    urlPatterns: [
        {
            localized: [
                ["en", "/en/saitobench/:path(.*)?"],
                ["id", "/saitobench/:path(.*)?"],
            ],
            pattern: "/saitobench/:path(.*)?",
        },
    ],
} satisfies Parameters<
    typeof import("@inlang/paraglide-js")["paraglideVitePlugin"]
>[0];
