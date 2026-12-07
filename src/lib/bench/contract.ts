// The benchmark contract: what every framework app serves, the load it takes and the frameworks in the suite.
// Shared by the runner (scripts/bench.ts) and the site, so it stays free of Node and browser APIs.
// docs/CONTRACT.md describes the same thing for people writing a framework app.

export const CONCURRENCY = [64, 512, 1024] as const;
export type Concurrency = (typeof CONCURRENCY)[number];

/** Resource caps, applied with `docker run` flags. */
export const LIMITS = {
    app: { cpus: 2, memoryGb: 2 },
    oha: { cpus: 4, memoryGb: 4, threads: 4 },
} as const;

/** Port every framework image listens on inside its container. */
export const APP_PORT = 8080;

export interface Framework {
    id: string;
    name: string;
    /** Print treatment 1–7 from the design system (`data-series`), repeating in list order. */
    series: number;
}

/** The design system has seven print treatments; past the seventh framework they repeat. */
export const SERIES_COUNT = 7;

/**
 * Every framework in the suite, in display order. To add one: append a line here, put its app in
 * frameworks/<id>/ (docs/CONTRACT.md) and run `bun run bench <id>`.
 */
const SUITE = [
    { id: "laravel-php", name: "Laravel · PHP" },
    { id: "laravel-rust", name: "Laravel · Rust" },
    { id: "laravel-go", name: "Laravel · Go" },
    { id: "tanstack-start", name: "TanStack Start" },
    { id: "vite-svelte", name: "Vite + Svelte" },
    { id: "sveltekit", name: "SvelteKit" },
    { id: "nextjs", name: "Next.js" },
];

export const FRAMEWORKS: readonly Framework[] = SUITE.map((f, i) => ({
    ...f,
    series: (i % SERIES_COUNT) + 1,
}));

export function frameworkOf(id: string): Framework | undefined {
    return FRAMEWORKS.find((f) => f.id === id);
}

// ---------- In-memory data ----------

export interface User {
    id: number;
    name: string;
    email: string;
    age: number;
    active: boolean;
    tags: string[];
}

export type NewUser = Omit<User, "id">;

/** Users 1..SEED_USERS exist when the app starts. */
export const SEED_USERS = 1000;

/** Deterministic seed user, so every app holds the same data. */
export function seedUser(id: number): User {
    return {
        active: id % 3 !== 0,
        age: 18 + ((id * 7) % 60),
        email: `user${id}@example.com`,
        id,
        name: `User ${id}`,
        tags: [`t${id % 5}`, `t${id % 7}`],
    };
}

export const NEW_USER: NewUser = {
    active: true,
    age: 36,
    email: "ada@example.com",
    name: "Ada Lovelace",
    tags: ["math", "engine"],
};

export const LIST_LIMIT = 100;
export const BULK_SIZE = 100;
export const COMPUTE_N = 100_000;

export function bulkUsers(): User[] {
    return Array.from({ length: BULK_SIZE }, (_, i) => seedUser(i + 1));
}

/** Primes below n, counted by trial division over odd divisors: the reference for /compute. */
export function countPrimes(n: number): number {
    let count = n > 2 ? 1 : 0;
    for (let k = 3; k < n; k += 2) {
        let prime = true;
        for (let d = 3; d * d <= k; d += 2) {
            if (k % d === 0) {
                prime = false;
                break;
            }
        }
        if (prime) count++;
    }
    return count;
}

// ---------- Routes ----------

export interface Route {
    id: string;
    label: string;
    method: "GET" | "POST";
    /** Path oha requests. A `[…]` pattern is expanded by oha's --rand-regex-url. */
    path: string;
    randomPath?: boolean;
    body?: unknown;
    /** Request used to verify the app before it is loaded. */
    probe: {
        path: string;
        status: number;
        check: (json: unknown) => string | null;
    };
}

const sameUser = (expected: User) => (json: unknown) =>
    JSON.stringify(json) === JSON.stringify(expected)
        ? null
        : `expected ${JSON.stringify(expected)}`;

export const ROUTES: readonly Route[] = [
    {
        id: "get-user",
        label: "GET /users/:id",
        method: "GET",
        path: "/users/[1-9][0-9]{0,2}",
        probe: {
            check: sameUser(seedUser(42)),
            path: "/users/42",
            status: 200,
        },
        randomPath: true,
    },
    {
        body: NEW_USER,
        id: "create-user",
        label: "POST /users",
        method: "POST",
        path: "/users",
        probe: {
            check: (json) => {
                const u = json as Partial<User>;
                if (typeof u.id !== "number" || u.id <= SEED_USERS)
                    return "expected a new numeric id above the seed";
                return u.name === NEW_USER.name && u.email === NEW_USER.email
                    ? null
                    : "expected the posted user back";
            },
            path: "/users",
            status: 201,
        },
    },
    {
        id: "serialize",
        label: "Serialize",
        method: "GET",
        path: `/users?limit=${LIST_LIMIT}`,
        probe: {
            check: (json) =>
                JSON.stringify(json) ===
                JSON.stringify(
                    Array.from({ length: LIST_LIMIT }, (_, i) =>
                        seedUser(i + 1),
                    ),
                )
                    ? null
                    : `expected users 1..${LIST_LIMIT}`,
            path: `/users?limit=${LIST_LIMIT}`,
            status: 200,
        },
    },
    {
        body: bulkUsers(),
        id: "deserialize",
        label: "Deserialize",
        method: "POST",
        path: "/users/bulk",
        probe: {
            check: (json) => {
                const expected = {
                    ageSum: bulkUsers().reduce((s, u) => s + u.age, 0),
                    count: BULK_SIZE,
                };
                return JSON.stringify(json) === JSON.stringify(expected)
                    ? null
                    : `expected ${JSON.stringify(expected)}`;
            },
            path: "/users/bulk",
            status: 200,
        },
    },
    {
        id: "compute",
        label: "Compute",
        method: "GET",
        path: `/compute?n=${COMPUTE_N}`,
        probe: {
            check: (json) => {
                const expected = {
                    n: COMPUTE_N,
                    primes: countPrimes(COMPUTE_N),
                };
                return JSON.stringify(json) === JSON.stringify(expected)
                    ? null
                    : `expected ${JSON.stringify(expected)}`;
            },
            path: `/compute?n=${COMPUTE_N}`,
            status: 200,
        },
    },
];

export function routeOf(id: string): Route | undefined {
    return ROUTES.find((r) => r.id === id);
}

// ---------- Client test ----------

/** Actions on the app's /client page, timed from click until the next frame has been laid out. */
export const CLIENT_ACTIONS = [
    { id: "create", label: "Create 1,000 rows" },
    { id: "update", label: "Update every 10th row" },
    { id: "filter", label: "Filter to active rows" },
    { id: "clear", label: "Clear all rows" },
] as const;

export type ClientActionId = (typeof CLIENT_ACTIONS)[number]["id"];

/** Rows the /client page renders from seed users 1..CLIENT_ROWS. */
export const CLIENT_ROWS = 1000;
export const CLIENT_RUNS = 7;
/** Chromium CPU throttle during the client test, to stand in for a mid-range phone. */
export const CLIENT_CPU_THROTTLE = 4;
