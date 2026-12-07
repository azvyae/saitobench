import { expect, test } from "bun:test";
import { join } from "node:path";
import { FRAMEWORKS, ROUTES } from "#lib/bench/contract.js";
import { parseResult } from "#lib/results/markdown.js";

// Guards pull requests: every committed result must parse and match its file name.
const dir = join(import.meta.dir, "../../benchmarks");
const files = [...new Bun.Glob("*.md").scanSync(dir)];

test("every benchmarks/*.md is a readable result", async () => {
    for (const file of files) {
        const result = parseResult(
            await Bun.file(join(dir, file)).text(),
            `benchmarks/${file}`,
        );
        expect(`${result.meta.framework}.md`).toBe(file);
        expect(FRAMEWORKS.some((f) => f.id === result.meta.framework)).toBe(
            true,
        );
        for (const row of result.server)
            expect(ROUTES.some((r) => r.id === row.route)).toBe(true);
    }
});
