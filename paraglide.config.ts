// Paraglide options, shared by vite.config.ts and scripts/paraglide.ts (which compiles the messages before
// svelte-check and the unit tests run, outside Vite).
//
// Every page lives under a locale prefix: /en/saitobench/… and /id/saitobench/…. Routes are written once under
// src/routes/saitobench; the reroute hook (src/hooks.ts) maps the localized address onto them.
export const PARAGLIDE = {
    emitTsDeclarations: true,
    outdir: "./src/lib/paraglide",
    project: "./project.inlang",
    strategy: ["url", "baseLocale"],
    trailingSlash: "always",
    urlPatterns: [
        {
            localized: [
                ["en", "/en/saitobench/:path(.*)?"],
                ["id", "/id/saitobench/:path(.*)?"],
            ],
            pattern: "/saitobench/:path(.*)?",
        },
    ],
} satisfies Parameters<
    typeof import("@inlang/paraglide-js")["paraglideVitePlugin"]
>[0];
