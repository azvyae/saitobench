import { FRAMEWORKS } from "#lib/bench/contract.js";
import { parseResult, type Result } from "#lib/results/markdown.js";

// Read at build time: every page is prerendered, so the markdown never ships to the browser.
const files = import.meta.glob<string>("/benchmarks/*.md", {
    eager: true,
    import: "default",
    query: "?raw",
});

/** Results in the suite's framework order. A file that doesn't parse fails the build with its name. */
export function loadResults(): Result[] {
    const results = Object.entries(files).map(([path, md]) =>
        parseResult(md, path.replace(/^\//, "")),
    );
    const order = (r: Result) =>
        FRAMEWORKS.findIndex((f) => f.id === r.meta.framework);
    for (const r of results) {
        if (order(r) === -1)
            throw new Error(
                `benchmarks/${r.meta.framework}.md: unknown framework id`,
            );
    }
    return results.sort((a, b) => order(a) - order(b));
}
