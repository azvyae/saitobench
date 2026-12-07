import { describe, expect, test } from "bun:test";
import {
    bulkUsers,
    countPrimes,
    FRAMEWORKS,
    ROUTES,
    SERIES_COUNT,
    seedUser,
} from "#lib/bench/contract.js";
import { niceMax, ticks } from "#lib/components/scale.js";
import { parseMem } from "../../scripts/bench.ts";

describe("contract", () => {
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
        expect(bulkUsers()).toHaveLength(100);
    });

    test("every probe accepts the reference answer", () => {
        const answers: Record<string, unknown> = {
            compute: { n: 100_000, primes: 9592 },
            "create-user": {
                ...seedUser(1),
                email: "ada@example.com",
                id: 1001,
                name: "Ada Lovelace",
            },
            deserialize: {
                ageSum: bulkUsers().reduce((s, u) => s + u.age, 0),
                count: 100,
            },
            "get-user": seedUser(42),
            serialize: Array.from({ length: 100 }, (_, i) => seedUser(i + 1)),
        };
        for (const route of ROUTES)
            expect(route.probe.check(answers[route.id])).toBeNull();
        expect(
            ROUTES.find((r) => r.id === "get-user")?.probe.check(seedUser(43)),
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
