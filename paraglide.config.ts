// Paraglide options, shared by vite.config.ts and scripts/paraglide.ts (which compiles the messages before
// svelte-check and the unit tests run, outside Vite).
//
// Saitobench lives on its own address, saitobench.azvya.dev. Indonesian pages carry no language prefix and
// English pages live under /en: /benchmarks/ and /en/benchmarks/, as on every azvya.dev product. Routes are
// written once under src/routes; the reroute hook (src/hooks.ts) maps the English address onto them. The old
// azvya.dev/saitobench/… and azvya.dev/en/saitobench/… addresses are sent here for good by the azvya.dev Worker.
//
// The language cookie has the name every azvya.dev product uses (LOCALE_COOKIE in azvya-network/locale); each
// product is its own host, so each site remembers its own choice. It is spelled out because Vite loads this
// file under Node, which can't import TypeScript from node_modules; tests/unit/og.test.ts keeps it equal.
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
                ["en", "/en/:path(.*)?"],
                ["id", "/:path(.*)?"],
            ],
            pattern: "/:path(.*)?",
        },
    ],
} satisfies Parameters<
    typeof import("@inlang/paraglide-js")["paraglideVitePlugin"]
>[0];
