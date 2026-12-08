// The benchmark contract: what every framework app serves, the load it takes and the frameworks in the suite.
// Shared by the runner (scripts/bench.ts) and the site, so it stays free of Node and browser APIs.
// docs/CONTRACT.md describes the same thing for people writing a framework app.

export const CONCURRENCY = [1024] as const;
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
    /** The project's own website, linked from its head-to-head pages. */
    site: string;
    /** The project's source code. */
    source: string;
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
    {
        id: "laravel-php",
        name: "Laravel · PHP",
        site: "https://laravel.com",
        source: "https://github.com/laravel/framework",
    },
    {
        id: "laravel-rust",
        name: "Laravel · Rust",
        site: "https://crates.io/crates/laravel-rust",
        source: "https://github.com/laravel/rust",
    },
    {
        id: "laravel-go",
        name: "Laravel · Go",
        site: "https://pkg.go.dev/go.laravel.com",
        source: "https://github.com/laravel/go",
    },
    {
        id: "tanstack-start",
        name: "TanStack Start",
        site: "https://tanstack.com/start",
        source: "https://github.com/TanStack/router",
    },
    {
        id: "vite-svelte",
        name: "Vite + Svelte",
        site: "https://svelte.dev",
        source: "https://github.com/sveltejs/svelte",
    },
    {
        id: "sveltekit-node",
        name: "SvelteKit · Node",
        site: "https://svelte.dev/docs/kit",
        source: "https://github.com/sveltejs/kit",
    },
    {
        id: "sveltekit-bun",
        name: "SvelteKit · Bun",
        site: "https://svelte.dev/docs/kit",
        source: "https://github.com/sveltejs/kit",
    },
    {
        id: "sveltekit-bun-isr",
        name: "SvelteKit · Bun ISR",
        site: "https://svelte.dev/docs/kit",
        source: "https://github.com/sveltejs/kit",
    },
    {
        id: "nextjs",
        name: "Next.js",
        site: "https://nextjs.org",
        source: "https://github.com/vercel/next.js",
    },
];

export const FRAMEWORKS: readonly Framework[] = SUITE.map((f, i) => ({
    ...f,
    series: (i % SERIES_COUNT) + 1,
}));

/** The name as people search for it: "SvelteKit · Node" reads "SvelteKit (Node)". */
export function plainName(f: Pick<Framework, "name">): string {
    const [head, variant] = f.name.split(" · ");
    return variant ? `${head} (${variant})` : head;
}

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

/** Users the serialize route answers with: 1..LIST_LIMIT, about 100 KB of JSON. */
export const LIST_LIMIT = 1000;
/** Rows of the server-rendered table on /ssr: users 1..SSR_ROWS. */
export const SSR_ROWS = 100;
/** Users in the POST /process body: 1..PROCESS_SIZE, about 100 KB of JSON. */
export const PROCESS_SIZE = 1000;

export function processUsers(): User[] {
    return Array.from({ length: PROCESS_SIZE }, (_, i) => seedUser(i + 1));
}

/** Primes below n, counted by trial division over odd divisors. */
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

/** A user's score on /process: the primes below 1000 + age * 50. */
export function scoreOf(user: Pick<User, "age">): number {
    return countPrimes(1000 + user.age * 50);
}

/** The reference answer to POST /process for a body of users. */
export function processAnswer(users: readonly User[]): {
    count: number;
    scoreSum: number;
} {
    return {
        count: users.length,
        scoreSum: users.reduce((s, u) => s + scoreOf(u), 0),
    };
}

// ---------- Routes ----------

export interface Route {
    id: string;
    label: string;
    method: "GET" | "POST";
    /** What the route answers with; JSON unless it says html. */
    kind?: "json" | "html";
    path: string;
    body?: unknown;
    /** Request used to verify the app before it is loaded. */
    probe: {
        path: string;
        status: number;
        /** Gets the parsed JSON, or the HTML text for an html route. */
        check: (body: unknown) => string | null;
    };
}

/** JSON with object keys sorted, so answers compare by value whatever key order the app sends. */
export function canonicalJson(value: unknown): string {
    return JSON.stringify(value, (_, v) =>
        v && typeof v === "object" && !Array.isArray(v)
            ? Object.fromEntries(
                  Object.entries(v as Record<string, unknown>).sort(
                      ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0),
                  ),
              )
            : v,
    );
}

/**
 * A probe check against a reference answer. The answer is computed on the first check, not when this module
 * loads: the site imports the contract on every page, and the process answer is real CPU work.
 */
const answers = (expected: () => unknown) => {
    let want: string | undefined;
    return (json: unknown) => {
        want ??= canonicalJson(expected());
        return canonicalJson(json) === want
            ? null
            : `expected ${want.slice(0, 120)}`;
    };
};

export const ROUTES: readonly Route[] = [
    {
        id: "serialize",
        label: "Serialize",
        method: "GET",
        path: `/users?limit=${LIST_LIMIT}`,
        probe: {
            check: answers(() =>
                Array.from({ length: LIST_LIMIT }, (_, i) => seedUser(i + 1)),
            ),
            path: `/users?limit=${LIST_LIMIT}`,
            status: 200,
        },
    },
    {
        body: processUsers(),
        id: "process",
        label: "Process",
        method: "POST",
        path: "/process",
        probe: {
            check: answers(() => processAnswer(processUsers())),
            path: "/process",
            status: 200,
        },
    },
    {
        id: "ssr",
        kind: "html",
        label: "SSR page",
        method: "GET",
        path: "/ssr",
        probe: {
            check: (html) => checkSsrPage(String(html)),
            path: "/ssr",
            status: 200,
        },
    },
];

/** A /process body with one invalid item (an empty name): the app must answer 422. */
export function invalidProcessBody(): User[] {
    const users = processUsers();
    users[500] = { ...users[500], name: "" };
    return users;
}

/** Checks the /ssr page: a full document with one `<tr data-id="n">` row per user 1..SSR_ROWS. */
export function checkSsrPage(html: string): string | null {
    if (!/^\s*<!doctype html>/i.test(html))
        return "expected a full HTML document starting with <!doctype html>";
    const rows = html.match(/<tr[^>]*\sdata-id="\d+"/g) ?? [];
    if (rows.length !== SSR_ROWS)
        return `expected ${SSR_ROWS} <tr data-id> rows, got ${rows.length}`;
    for (let n = 1; n <= SSR_ROWS; n++) {
        const u = seedUser(n);
        const at = html.search(new RegExp(`<tr[^>]*\\sdata-id="${n}"`));
        const row = html.slice(at, html.indexOf("</tr>", at));
        for (const cell of [
            String(u.id),
            u.name,
            u.email,
            String(u.age),
            u.active ? "yes" : "no",
            u.tags.join(", "),
        ]) {
            if (!row.includes(cell)) return `row ${n} is missing "${cell}"`;
        }
    }
    return null;
}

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
/** Measured runs of the client test, after one warm-up run that isn't counted; the median is kept. */
export const CLIENT_RUNS = 3;
/** Chromium CPU throttle during the client test, to stand in for a mid-range phone. */
export const CLIENT_CPU_THROTTLE = 4;
