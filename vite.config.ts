import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { BASE } from "./src/lib/site.ts";

export default defineConfig({
    plugins: [
        sveltekit({
            // Every page is prerendered from benchmarks/*.md into ./build/saitobench, so the static assets
            // directory serves them at the same /saitobench path the azvya.dev Worker forwards.
            adapter: adapter({
                assets: `build${BASE}`,
                fallback: "404.html",
                pages: `build${BASE}`,
                strict: true,
            }),
            compilerOptions: {
                runes: ({ filename }) =>
                    filename.split(/[/\\]/).includes("node_modules")
                        ? undefined
                        : true,
            },
            paths: { base: BASE },
        }),
    ],
    server: { fs: { allow: ["benchmarks"] } },
});
