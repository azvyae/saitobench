# saitobench

サイトベンチ · site bench. An open source benchmark of web frameworks under the same load on the same small box.

Every framework runs alone in a Docker container capped at **2 CPUs and 2 GB RAM** and is loaded by [oha](https://github.com/hatoo/oha) (4 threads, 4 CPUs, 4 GB) at concurrency **1024**, 15 seconds per route after a 5-second warm-up. There is no database: each app keeps its data in memory.

| Route | Measures |
| --- | --- |
| `GET /users?limit=1000` | serialization of 1,000 users |
| `POST /process` | deserialization and validation of 1,000 users, then CPU work per user |
| `GET /ssr` | server-side HTML rendering of a 100-row table |
| `/client` in Chromium | client-side cost of rendering and updating 1,000 rows |

Metrics: RPS (2xx only), p50 / p90 / p99 latency, mean CPU, peak memory, and the client timings.

Frameworks so far: Laravel (PHP), Laravel (Rust), Laravel (Go), TanStack Start, Vite + Svelte, SvelteKit (Node, Bun, Bun ISR), Next.js. The list is open: adding one is a line in `src/lib/bench/contract.ts` plus the app (see [docs/CONTRACT.md](docs/CONTRACT.md)).

## Layout

```
frameworks/      one folder per framework app, each with a Dockerfile (gitignored, see docs/CONTRACT.md)
benchmarks/      one markdown result per framework, overwritten on every run
scripts/bench.ts the runner
src/             the static site, built from benchmarks/*.md
design/          the design system specimen (tokens, components, fonts)
```

## Run it

Needs Docker and Bun.

```bash
bun install
bunx playwright install chromium     # once, for the client test
bun run bench:verify sveltekit       # check one app against the contract
bun run bench sveltekit              # load it and write benchmarks/sveltekit.md
bun run bench                        # every app found in frameworks/
```

`DURATION=5s`, `CONCURRENCY=64`, `WARMUP=2s` and `SKIP_CLIENT=1` shorten a run while you work on an app. Published results use the defaults.

## Site

```bash
bun run dev      # http://localhost:5173
bun run build    # static output in ./build
```

The site is prerendered from `benchmarks/*.md` and served at **azvya.dev/saitobench** (English at `/saitobench/`, Indonesian at `/saitobench/id/`; locally at http://localhost:5173/saitobench/). It deploys as a Cloudflare Worker serving static assets (`wrangler.jsonc`, no bindings or secrets); the azvya.dev Worker forwards `/saitobench*` to it through a service binding.

## Contribute

1. Put the app in `frameworks/<id>/` following [docs/CONTRACT.md](docs/CONTRACT.md).
2. `bun run bench <id>`.
3. Open a pull request with the updated `benchmarks/<id>.md`, and say in the description where the app's source lives.
