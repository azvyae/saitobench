import { paraglideVitePlugin } from "@inlang/paraglide-js";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import { PARAGLIDE } from "./paraglide.config.ts";

/**
 * Paraglide's runtime imports a URLPattern polyfill (30 KB) on every page. Browsers released since 2025 have
 * URLPattern built in, so in the browser bundle the polyfill loads only where it is missing.
 */
function urlPatternOnDemand(): Plugin {
    const id = "\0sb-urlpattern";
    return {
        enforce: "pre",
        load: (key) =>
            key === id
                ? `if (!("URLPattern" in globalThis)) await import("@inlang/paraglide-js/urlpattern-polyfill");`
                : undefined,
        name: "saitobench:urlpattern-on-demand",
        // The import inside the stand-in (importer === id) resolves to the real polyfill.
        resolveId: (source, importer, options) =>
            source === "@inlang/paraglide-js/urlpattern-polyfill" &&
            importer !== id &&
            !options?.ssr
                ? id
                : undefined,
    };
}

export default defineConfig({
    plugins: [
        urlPatternOnDemand(),
        tailwindcss(),
        paraglideVitePlugin(PARAGLIDE),
        sveltekit({
            // Prerendered into ./build: pages at build/en/saitobench and build/id/saitobench, the app's own
            // files under build/saitobench. The azvya.dev Worker forwards all three prefixes here.
            adapter: adapter({
                assets: "build",
                fallback: "404.html",
                pages: "build",
                strict: true,
            }),
            appDir: "saitobench/_app",
            compilerOptions: {
                runes: ({ filename }) =>
                    filename.split(/[/\\]/).includes("node_modules")
                        ? undefined
                        : true,
            },
            // The whole stylesheet (about 66 KB, 13 KB gzipped, with Tailwind and the shared Azvya.dev design system)
            // goes inline in every page, so the first paint waits on no request.
            inlineStyleThreshold: 80_000,
            // Crawling starts from both localized home pages; every other page is linked from them, except the
            // privacy policy, whose footer link is an absolute azvya.dev URL the crawler doesn't follow.
            prerender: {
                entries: [
                    "/en/saitobench/",
                    "/id/saitobench/",
                    "/en/saitobench/privacy/",
                    "/id/saitobench/privacy/",
                ],
            },
        }),
    ],
    server: { fs: { allow: ["benchmarks"] } },
});
