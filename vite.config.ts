import { paraglideVitePlugin } from "@inlang/paraglide-js";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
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
        paraglideVitePlugin(PARAGLIDE),
        sveltekit({
            // Prerendered into ./build, served at saitobench.azvya.dev: Indonesian pages at the root, English pages
            // under build/en, the app's own files in build/_app.
            adapter: adapter({
                assets: "build",
                fallback: "404.html",
                pages: "build",
                strict: true,
            }),
            compilerOptions: {
                runes: ({ filename }) =>
                    filename.split(/[/\\]/).includes("node_modules")
                        ? undefined
                        : true,
            },
            // The whole stylesheet (about 45 KB) goes inline in every page, so the first paint waits on no request.
            inlineStyleThreshold: 64_000,
            // Crawling starts from both localized home pages; every other page is linked from them. The privacy
            // policy is listed too: its footer link comes from azvya-network, not from this repo.
            prerender: {
                entries: ["/en/", "/", "/en/privacy/", "/privacy/"],
            },
        }),
    ],
    server: { fs: { allow: ["benchmarks"] } },
});
