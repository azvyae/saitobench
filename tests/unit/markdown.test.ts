import { describe, expect, test } from "bun:test";
import {
    parseResult,
    type Result,
    ResultParseError,
    toMarkdown,
} from "#lib/results/markdown.js";

const result: Result = {
    client: [
        { action: "create", ms: 41.25 },
        { action: "clear", ms: 3 },
    ],
    jsKb: 18.4,
    meta: {
        date: "2026-12-07T10:00:00.000Z",
        duration: "30s",
        framework: "sveltekit",
        host: "AMD Ryzen 7 · 16 threads",
        name: "SvelteKit",
        oha: "1.17.0",
        runtime: "bun 1.3",
        version: "2.49.0",
    },
    server: [
        {
            c: 64,
            cpu: 187.4,
            errors: 0,
            mem: 121.6,
            p50: 1.234,
            p90: 2.5,
            p99: 7.891,
            route: "get-user",
            rps: 51234.7,
        },
        {
            c: 512,
            cpu: 199,
            errors: 12,
            mem: 140,
            p50: 9,
            p90: 14.25,
            p99: 40,
            route: "compute",
            rps: 812,
        },
    ],
};

describe("result markdown", () => {
    test("reads back what the runner writes, rounded as printed", () => {
        const back = parseResult(toMarkdown(result));
        expect(back.meta).toEqual(result.meta);
        expect(back.jsKb).toBe(18.4);
        expect(back.client).toEqual([
            { action: "create", ms: 41.25 },
            { action: "clear", ms: 3 },
        ]);
        expect(back.server[0]).toEqual({
            c: 64,
            cpu: 187,
            errors: 0,
            mem: 122,
            p50: 1.23,
            p90: 2.5,
            p99: 7.89,
            route: "get-user",
            rps: 51235,
        });
        expect(back.server).toHaveLength(2);
    });

    test("a result without a client run keeps jsKb empty", () => {
        const back = parseResult(
            toMarkdown({ ...result, client: [], jsKb: null }),
        );
        expect(back.client).toEqual([]);
        expect(back.jsKb).toBeNull();
    });

    test("names the file and the problem when a hand edit breaks it", () => {
        const md = toMarkdown(result).replace(
            "| get-user | 64 | 51235 |",
            "| get-user | 64 | fast |",
        );
        expect(() => parseResult(md, "benchmarks/sveltekit.md")).toThrow(
            new ResultParseError(
                'benchmarks/sveltekit.md: "fast" is not a number',
            ),
        );
        expect(() =>
            parseResult(md.replace(/^version: .*$/m, ""), "x.md"),
        ).toThrow('front matter is missing "version"');
    });
});
