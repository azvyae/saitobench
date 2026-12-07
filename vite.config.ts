import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        sveltekit({
            // Every page is prerendered from benchmarks/*.md into ./build.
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
        }),
    ],
    server: { fs: { allow: ["benchmarks"] } },
});
