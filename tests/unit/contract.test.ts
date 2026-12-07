import { describe, expect, test } from "bun:test";
import {
    canonicalJson,
    checkSsrPage,
    countPrimes,
    FRAMEWORKS,
    invalidProcessBody,
    processAnswer,
    processUsers,
    ROUTES,
    SERIES_COUNT,
    seedUser,
} from "#lib/bench/contract.js";
import { niceMax, ticks } from "#lib/components/scale.js";
import { parseMem } from "../../scripts/bench.ts";

const ssrRow = (n: number) => {
    const u = seedUser(n);
    return `<tr data-id="${n}"><td>${n}</td><td>${u.name}</td><td>${u.email}</td><td>${u.age}</td><td>${u.active ? "yes" : "no"}</td><td>${u.tags.join(", ")}</td></tr>`;
};
const ssrPage = (rows: string[]) =>
    `<!doctype html><html><body><table>${rows.join("")}</table></body></html>`;

describe("contract", () => {
    test("answers compare by value, not key order", () => {
        expect(canonicalJson({ a: [{ c: 3, d: 2 }], b: 1 })).toBe(
            canonicalJson({ a: [{ c: 3, d: 2 }], b: 1 }),
        );
    });

    test("the /ssr check accepts the reference page and rejects wrong ones", () => {
        const rows = Array.from({ length: 100 }, (_, i) => ssrRow(i + 1));
        expect(checkSsrPage(ssrPage(rows))).toBeNull();
        expect(checkSsrPage(ssrPage(rows.slice(1)))).toContain("got 99");
        expect(
            checkSsrPage(ssrPage(rows).replace("user7@example.com", "x")),
        ).toContain("row 7");
        expect(checkSsrPage(`<html>${rows.join("")}</html>`)).toContain(
            "doctype",
        );
    });

    test("the compute reference counts primes", () => {
        expect(countPrimes(2)).toBe(0);
        expect(countPrimes(3)).toBe(1);
        expect(countPrimes(100)).toBe(25);
        expect(countPrimes(100_000)).toBe(9592);
    });

    test("seed users are the same on every call", () => {
        expect(seedUser(42)).toEqual({
            active: false,
            age: 72,
            email: "user42@example.com",
            id: 42,
            name: "User 42",
            tags: ["t2", "t0"],
        });
        expect(processUsers()).toHaveLength(1000);
    });

    test("the /process reference scores every user", () => {
        // ages run 18..77, so each score counts the primes below 1900..4850
        expect(processAnswer([seedUser(1)])).toEqual({
            count: 1,
            scoreSum: countPrimes(1000 + 25 * 50),
        });
        expect(processAnswer(processUsers())).toEqual({
            count: 1000,
            scoreSum: 474073,
        });
        expect(invalidProcessBody()[500]?.name).toBe("");
    });

    test("every probe accepts the reference answer", () => {
        const answers: Record<string, unknown> = {
            process: { count: 1000, scoreSum: 474073 },
            serialize: Array.from({ length: 1000 }, (_, i) => seedUser(i + 1)),
            ssr: ssrPage(Array.from({ length: 100 }, (_, i) => ssrRow(i + 1))),
        };
        for (const route of ROUTES)
            expect(route.probe.check(answers[route.id])).toBeNull();
        expect(
            ROUTES.find((r) => r.id === "process")?.probe.check({
                count: 1000,
                scoreSum: 1,
            }),
        ).not.toBeNull();
    });

    test("framework ids are unique and safe as file names", () => {
        expect(new Set(FRAMEWORKS.map((f) => f.id)).size).toBe(
            FRAMEWORKS.length,
        );
        for (const f of FRAMEWORKS) {
            expect(f.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        }
    });

    test("print treatments repeat in list order past the seventh framework", () => {
        FRAMEWORKS.forEach((f, i) => {
            expect(f.series).toBe((i % SERIES_COUNT) + 1);
        });
    });
});

describe("runner helpers", () => {
    test("docker stats memory turns into MB", () => {
        expect(parseMem("100MiB / 2GiB")).toBeCloseTo(104.86, 1);
        expect(parseMem("1.5GiB / 2GiB")).toBeCloseTo(1610.6, 0);
        expect(parseMem("512kB / 2GiB")).toBeCloseTo(0.512, 3);
    });

    test("chart scales end on a round number", () => {
        expect(niceMax(0)).toBe(1);
        expect(niceMax(38_000)).toBe(50_000);
        expect(niceMax(199)).toBe(200);
        expect(ticks(200)).toEqual([0, 50, 100, 150, 200]);
    });
});
