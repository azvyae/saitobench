// Runs the suite against the framework apps in frameworks/<id>/ and overwrites benchmarks/<id>.md.
//
//   bun run bench                    every framework that has frameworks/<id>/Dockerfile
//   bun run bench sveltekit-node nextjs   only these
//   bun run bench:verify sveltekit-node   build, start and check every route against the contract, no load
//
// Env: DURATION (default 15s), WARMUP (default 5s), CONCURRENCY (default "1024"), SKIP_CLIENT=1.

import { existsSync } from "node:fs";
import { cpus } from "node:os";
import { join } from "node:path";
import {
    APP_PORT,
    CLIENT_ACTIONS,
    CLIENT_CPU_THROTTLE,
    CLIENT_RUNS,
    CONCURRENCY,
    FRAMEWORKS,
    type Framework,
    invalidProcessBody,
    LIMITS,
    ROUTES,
    type Route,
} from "#lib/bench/contract.js";
import {
    type ClientRow,
    type ServerRow,
    toMarkdown,
} from "#lib/results/markdown.js";

const ROOT = join(import.meta.dir, "..");
const NETWORK = "saitobench";
const APP = "saitobench-app";
const HOST_PORT = 18_080;
const OHA_IMAGE = "ghcr.io/hatoo/oha:latest";

const DURATION = process.env.DURATION ?? "15s";
const WARMUP = process.env.WARMUP ?? "5s";
const LEVELS = (process.env.CONCURRENCY ?? CONCURRENCY.join(","))
    .split(",")
    .map(Number);

// ---------- Shell helpers ----------

async function sh(
    cmd: string[],
    opts: { quiet?: boolean; allowFail?: boolean } = {},
): Promise<string> {
    const proc = Bun.spawn(cmd, { stderr: "pipe", stdout: "pipe" });
    const [out, err, code] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
        proc.exited,
    ]);
    if (code !== 0 && !opts.allowFail)
        throw new Error(
            `${cmd.slice(0, 3).join(" ")} … exited ${code}\n${err.trim()}`,
        );
    if (!opts.quiet && err.trim() && code !== 0) console.error(err.trim());
    return out;
}

const log = (msg: string) => console.log(`· ${msg}`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Container lifecycle ----------

async function build(
    fw: Framework,
): Promise<{ version: string; runtime: string }> {
    log(`${fw.id}: docker build`);
    await sh([
        "docker",
        "build",
        "-t",
        `saitobench/${fw.id}`,
        join(ROOT, "frameworks", fw.id),
    ]);
    const labels = JSON.parse(
        await sh([
            "docker",
            "image",
            "inspect",
            "--format",
            "{{json .Config.Labels}}",
            `saitobench/${fw.id}`,
        ]),
    ) as Record<string, string> | null;
    const version = labels?.["saitobench.version"];
    const runtime = labels?.["saitobench.runtime"];
    if (!version || !runtime) {
        throw new Error(
            `${fw.id}: the Dockerfile needs LABEL saitobench.version="…" saitobench.runtime="…"`,
        );
    }
    return { runtime, version };
}

async function stopApp() {
    await sh(["docker", "rm", "-f", APP], { allowFail: true, quiet: true });
}

async function startApp(fw: Framework) {
    await stopApp();
    await sh(["docker", "network", "create", NETWORK], {
        allowFail: true,
        quiet: true,
    });
    await sh([
        "docker",
        "run",
        "-d",
        "--name",
        APP,
        "--network",
        NETWORK,
        // 1,024 connections plus the process's own files go past Docker's default limit of 1,024.
        "--ulimit",
        "nofile=65536:65536",
        `--cpus=${LIMITS.app.cpus}`,
        `--memory=${LIMITS.app.memoryGb}g`,
        `--memory-swap=${LIMITS.app.memoryGb}g`,
        "-p",
        `127.0.0.1:${HOST_PORT}:${APP_PORT}`,
        `saitobench/${fw.id}`,
    ]);
    const deadline = Date.now() + 60_000;
    while (Date.now() < deadline) {
        try {
            const res = await fetch(
                `http://127.0.0.1:${HOST_PORT}/users?limit=1`,
            );
            if (res.ok) return;
        } catch {
            // not listening yet
        }
        await sleep(500);
    }
    const logs = await sh(["docker", "logs", "--tail", "30", APP], {
        allowFail: true,
    });
    throw new Error(
        `${fw.id}: no answer on /users?limit=1 within 60s\n${logs}`,
    );
}

// ---------- Contract check ----------

async function probe(route: Route): Promise<string | null> {
    const res = await fetch(
        `http://127.0.0.1:${HOST_PORT}${route.probe.path}`,
        {
            body:
                route.body === undefined
                    ? undefined
                    : JSON.stringify(route.body),
            headers:
                route.body === undefined
                    ? undefined
                    : { "content-type": "application/json" },
            method: route.method,
        },
    );
    if (res.status !== route.probe.status)
        return `status ${res.status}, expected ${route.probe.status}`;
    const type = route.kind === "html" ? "text/html" : "application/json";
    if (!res.headers.get("content-type")?.includes(type))
        return `content-type is not ${type}`;
    return route.probe.check(
        route.kind === "html" ? await res.text() : await res.json(),
    );
}

async function probeInvalid(): Promise<string | null> {
    const res = await fetch(`http://127.0.0.1:${HOST_PORT}/process`, {
        body: JSON.stringify(invalidProcessBody()),
        headers: { "content-type": "application/json" },
        method: "POST",
    });
    return res.status === 422
        ? null
        : `POST /process with an invalid item gave ${res.status}, expected 422`;
}

async function verify(fw: Framework): Promise<string[]> {
    await startApp(fw);
    const failures: string[] = [];
    for (const route of ROUTES) {
        const fail = await probe(route);
        if (fail) failures.push(`${route.label}: ${fail}`);
    }
    const invalid = await probeInvalid();
    if (invalid) failures.push(invalid);
    return failures;
}

// ---------- Load ----------

interface OhaJson {
    summary: { total: number };
    latencyPercentiles: Record<string, number | null>;
    statusCodeDistribution: Record<string, number>;
    errorDistribution: Record<string, number>;
}

function ohaArgs(route: Route, c: number, duration: string): string[] {
    const args = [
        "docker",
        "run",
        "--rm",
        "--network",
        NETWORK,
        "--ulimit",
        "nofile=65536:65536",
        `--cpus=${LIMITS.oha.cpus}`,
        `--memory=${LIMITS.oha.memoryGb}g`,
        `--memory-swap=${LIMITS.oha.memoryGb}g`,
        OHA_IMAGE,
        "--no-tui",
        "--output-format",
        "json",
        "--worker-threads",
        String(LIMITS.oha.threads),
        "-z",
        duration,
        // Let requests in flight at the deadline finish; otherwise oha counts them as errors.
        "--wait-ongoing-requests-after-deadline",
        "-c",
        String(c),
        "-m",
        route.method,
    ];
    if (route.body !== undefined)
        args.push("-T", "application/json", "-d", JSON.stringify(route.body));
    args.push(`http://${APP}:${APP_PORT}${route.path}`);
    return args;
}

interface Sample {
    cpu: number;
    memMb: number;
}

const UNIT: Record<string, number> = {
    B: 1 / 1e6,
    GB: 1000,
    GiB: 1073.741824,
    KiB: 0.001024,
    kB: 0.001,
    MB: 1,
    MiB: 1.048576,
};

/** "123.4MiB / 2GiB" → MB of the first figure. */
export function parseMem(usage: string): number {
    const m = /^([\d.]+)\s*([A-Za-z]+)/.exec(usage.trim());
    if (!m) return 0;
    return Number(m[1]) * (UNIT[m[2]] ?? 0);
}

async function sampleWhile(running: Promise<unknown>): Promise<Sample[]> {
    const samples: Sample[] = [];
    let done = false;
    running.finally(() => {
        done = true;
    });
    while (!done) {
        const out = await sh(
            ["docker", "stats", "--no-stream", "--format", "{{json .}}", APP],
            {
                allowFail: true,
                quiet: true,
            },
        );
        if (out.trim() && !done) {
            const s = JSON.parse(out) as { CPUPerc: string; MemUsage: string };
            samples.push({
                cpu: Number.parseFloat(s.CPUPerc),
                memMb: parseMem(s.MemUsage),
            });
        }
    }
    return samples;
}

async function load(route: Route, c: number): Promise<ServerRow> {
    const running = sh(ohaArgs(route, c, DURATION));
    const [out, samples] = await Promise.all([running, sampleWhile(running)]);
    const oha = JSON.parse(out) as OhaJson;
    const ok = Object.entries(oha.statusCodeDistribution)
        .filter(([code]) => code.startsWith("2"))
        .reduce((s, [, n]) => s + n, 0);
    const bad = Object.entries(oha.statusCodeDistribution)
        .filter(([code]) => !code.startsWith("2"))
        .reduce((s, [, n]) => s + n, 0);
    const errors =
        bad + Object.values(oha.errorDistribution).reduce((s, n) => s + n, 0);
    const ms = (k: string) => (oha.latencyPercentiles[k] ?? 0) * 1000;
    const steady = samples.slice(1); // the first sample overlaps container idle time
    const cpu = steady.length
        ? steady.reduce((s, x) => s + x.cpu, 0) / steady.length
        : 0;
    const mem = samples.reduce((m, x) => Math.max(m, x.memMb), 0);
    return {
        c,
        cpu,
        errors,
        mem,
        p50: ms("p50"),
        p90: ms("p90"),
        p99: ms("p99"),
        route: route.id,
        rps: ok / oha.summary.total,
    };
}

// ---------- Client test ----------

async function clientTest(): Promise<{
    rows: ClientRow[];
    jsKb: number | null;
}> {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch();
    const times = new Map<string, number[]>(
        CLIENT_ACTIONS.map((a) => [a.id, []]),
    );
    let jsKb: number | null = null;
    try {
        // Run 0 warms the browser and the app up and isn't counted.
        for (let run = 0; run <= CLIENT_RUNS; run++) {
            const context = await browser.newContext();
            const page = await context.newPage();
            const cdp = await context.newCDPSession(page);
            await cdp.send("Emulation.setCPUThrottlingRate", {
                rate: CLIENT_CPU_THROTTLE,
            });
            await page.goto(`http://127.0.0.1:${HOST_PORT}/client`, {
                waitUntil: "load",
            });
            await page.waitForSelector("[data-saitobench-ready]");
            for (const action of CLIENT_ACTIONS) {
                const ms = await page.evaluate(async (id) => {
                    const button = document.getElementById(id);
                    if (!button) throw new Error(`#${id} missing on /client`);
                    const t0 = performance.now();
                    button.click();
                    await new Promise<void>((r) =>
                        requestAnimationFrame(() => setTimeout(r, 0)),
                    );
                    void document.body.offsetHeight;
                    return performance.now() - t0;
                }, action.id);
                if (run > 0) times.get(action.id)?.push(ms);
            }
            if (jsKb === null) {
                // Every JavaScript file the page downloads: script tags, module preloads and lazy chunks.
                jsKb = await page.evaluate(
                    () =>
                        performance
                            .getEntriesByType("resource")
                            .filter((e) =>
                                /\.m?js$/.test(new URL(e.name).pathname),
                            )
                            .reduce(
                                (s, e) =>
                                    s +
                                    (e as PerformanceResourceTiming)
                                        .transferSize,
                                0,
                            ) / 1024,
                );
            }
            await context.close();
        }
    } finally {
        await browser.close();
    }
    const median = (xs: number[]) =>
        [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
    return {
        jsKb,
        rows: CLIENT_ACTIONS.map((a) => ({
            action: a.id,
            ms: median(times.get(a.id) ?? []),
        })),
    };
}

// ---------- Main ----------

async function runFramework(fw: Framework) {
    const { version, runtime } = await build(fw);
    const failures = await verify(fw);
    if (failures.length)
        throw new Error(
            `${fw.id} does not meet the contract:\n  ${failures.join("\n  ")}`,
        );

    const server: ServerRow[] = [];
    for (const route of ROUTES) {
        await startApp(fw); // a fresh container per route, so one route's memory never carries into the next
        log(`${fw.id}: ${route.label} warm-up ${WARMUP}`);
        await sh(ohaArgs(route, CONCURRENCY[0], WARMUP));
        for (const c of LEVELS) {
            log(`${fw.id}: ${route.label} c=${c} for ${DURATION}`);
            server.push(await load(route, c));
        }
    }

    let client: Awaited<ReturnType<typeof clientTest>> = {
        jsKb: null,
        rows: [],
    };
    if (!process.env.SKIP_CLIENT) {
        await startApp(fw);
        log(
            `${fw.id}: client test, ${CLIENT_RUNS} runs at ${CLIENT_CPU_THROTTLE}x CPU throttle`,
        );
        client = await clientTest();
    }
    await stopApp();

    const ohaVersion = (
        await sh(["docker", "run", "--rm", OHA_IMAGE, "--version"])
    )
        .trim()
        .replace(/^oha\s+/, "");
    const cpu = cpus();
    const md = toMarkdown({
        client: client.rows,
        jsKb: client.jsKb,
        meta: {
            date: new Date().toISOString(),
            duration: DURATION,
            framework: fw.id,
            host: `${cpu[0]?.model.trim() ?? "unknown"} · ${cpu.length} threads`,
            name: fw.name,
            oha: ohaVersion,
            runtime,
            version,
        },
        server,
    });
    await Bun.write(join(ROOT, "benchmarks", `${fw.id}.md`), md);
    log(`${fw.id}: wrote benchmarks/${fw.id}.md`);
}

async function main() {
    const args = process.argv.slice(2);
    const verifyOnly = args.includes("--verify");
    const ids = args.filter((a) => !a.startsWith("--"));
    const unknown = ids.filter((id) => !FRAMEWORKS.some((f) => f.id === id));
    if (unknown.length)
        throw new Error(`unknown framework: ${unknown.join(", ")}`);

    const picked = FRAMEWORKS.filter((f) =>
        ids.length ? ids.includes(f.id) : true,
    ).filter((f) => {
        const ok = existsSync(join(ROOT, "frameworks", f.id, "Dockerfile"));
        if (!ok)
            log(`${f.id}: skipped, frameworks/${f.id}/Dockerfile not found`);
        return ok;
    });
    if (!picked.length)
        throw new Error(
            "no framework app found in frameworks/ (see docs/CONTRACT.md)",
        );

    try {
        for (const fw of picked) {
            if (verifyOnly) {
                await build(fw);
                const failures = await verify(fw);
                log(
                    failures.length
                        ? `${fw.id}: FAIL\n  ${failures.join("\n  ")}`
                        : `${fw.id}: meets the contract`,
                );
                if (failures.length) process.exitCode = 1;
            } else {
                await runFramework(fw);
            }
        }
    } finally {
        await stopApp();
    }
}

if (import.meta.main) {
    main().catch((e) => {
        console.error(e instanceof Error ? e.message : e);
        process.exit(1);
    });
}
