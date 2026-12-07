import { paraglideVitePlugin } from "@inlang/paraglide-js";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { PARAGLIDE } from "./paraglide.config.ts";

export default defineConfig({
    plugins: [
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
            // Crawling starts from both localized home pages; every other page is linked from them.
            prerender: { entries: ["/en/saitobench/", "/id/saitobench/"] },
        }),
    ],
    server: { fs: { allow: ["benchmarks"] } },
});
