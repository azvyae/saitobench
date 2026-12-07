# saitobench

サイトベンチ · site bench. An open source benchmark of web frameworks under the same load on the same small box.

Every framework runs alone in a Docker container capped at **2 CPUs and 2 GB RAM** and is loaded by [oha](https://github.com/hatoo/oha) (4 threads, 4 CPUs, 4 GB) at concurrency **64, 512 and 1024**. There is no database: each app keeps its data in memory.

| Route | Measures |
| --- | --- |
| `GET /users/:id` | lookup and JSON response |
| `POST /users` | body parsing, validation, insert |
| `GET /users?limit=100` | serialization |
| `POST /users/bulk` | deserialization of 100 users |
| `GET /compute?n=100000` | CPU-bound work |
| `/client` in Chromium | client-side cost of rendering and updating 1,000 rows |

Metrics: RPS (2xx only), p50 / p90 / p99 latency, mean CPU, peak memory, and the client timings.

Frameworks so far: Laravel (PHP), Laravel (Rust), Laravel (Go), TanStack Start, Vite + Svelte, SvelteKit, Next.js. The list is open: adding one is a line in `src/lib/bench/contract.ts` plus the app (see [docs/CONTRACT.md](docs/CONTRACT.md)).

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

`DURATION=10s`, `CONCURRENCY=64`, `WARMUP=5s` and `SKIP_CLIENT=1` shorten a run while you work on an app. Published results use the defaults.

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
