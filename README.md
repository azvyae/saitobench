# saitobench

サイトベンチ · site bench. An open source benchmark of web frameworks under the same load on the same small box, for picking the tech stack your vibe-coded app runs on before the first prompt.

Every framework runs alone in a Docker container capped at **2 CPUs and 2 GB RAM** and is loaded by [oha](https://github.com/hatoo/oha) (4 threads, 4 CPUs, 4 GB) at concurrency **1024**, 15 seconds per route after a 5-second warm-up. There is no database: each app keeps its data in memory.

| Route | Measures |
| --- | --- |
| `GET /users?limit=1000` | serialization of 1,000 users |
| `POST /process` | deserialization and validation of 1,000 users, then CPU work per user |
| `GET /ssr` | server-side HTML rendering of a 100-row table |
| `/client` in Chromium | client-side cost of rendering and updating 1,000 rows |

Metrics: RPS (2xx only), p50 / p90 / p99 latency, mean CPU, peak memory, and the client timings.

Frameworks so far: Laravel (PHP), Laravel (Rust), Laravel (Go), TanStack Start, Vite + Svelte, SvelteKit (Node, Bun, Bun ISR), Next.js. The list is open: adding one is an entry in `src/lib/bench/contract.ts` (id, name, website, source) and a paragraph in `src/lib/i18n/frameworks.ts`, plus the app (see [docs/CONTRACT.md](docs/CONTRACT.md)).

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
bun run dev      # http://localhost:5173/ (English at /en/)
bun run build    # static output in ./build
bun run og       # redraw the social preview cards after results change
```

The site is prerendered from `benchmarks/*.md`. Pages are localized by [Paraglide](https://paraglidejs.com): Indonesian at **saitobench.azvya.dev/** without a prefix, English at **saitobench.azvya.dev/en/** (locally http://localhost:5173/en/). The app's own files sit at the root (`/_app`, `/fonts`, `/og`, `sitemap.xml`, `robots.txt`).

| Page | Path |
| --- | --- |
| Method | `/`, `/en/` |
| Benchmarks (every framework, every route, the six newest head-to-heads) | `/benchmarks/`, `/en/benchmarks/` |
| Head to head, one per pair of measured frameworks, with a written verdict and links to the other matchups of both frameworks | `/<a>-vs-<b>/`, `/en/<a>-vs-<b>/` |

Each head-to-head page is generated from the two result files: the verdict (tie, slight edge, clear win, far ahead, another class) comes from `src/lib/results/headtohead.ts` and the sentences from `messages/{en,id}.json` (`h2h_*`), so rerunning a framework rewrites every page it appears on. The navbar's Frameworks menu lists every framework's benchmarks and a hand-picked set of popular head-to-heads (`POPULAR_PAIRS` in `src/lib/site.ts`). Every chart says which way is better and prints the best value in solid red. The language switch lives in the footer only. Saitobench's own privacy policy (`/privacy/` and `/en/privacy/`, copy in `src/lib/i18n/privacy.ts`) covers Cloudflare, Google AdSense and the language cookie; the footer links to it from azvya-network. `bun run build` also writes `build/sitemap.xml` with every page in both languages and hreflang alternates; `static/robots.txt` points at it. The old addresses under `azvya.dev/saitobench/…` and `azvya.dev/en/saitobench/…` are redirected for good by the azvya.dev Worker; the paths that had moved before that (`/compare/`, `/id/…`, `/benchmarks/<a>-vs-<b>/`) redirect through `static/_redirects`.

The language choice is a cookie with the name every azvya.dev product uses (`AZVYA_LOCALE`, from `azvya-network/locale`); each product is its own host, so each site remembers its own choice. Every page carries a canonical URL, hreflang alternates, Open Graph and Twitter tags (`src/lib/components/Seo.svelte`) and a 1200×630 preview card in its own language. The cards are PNGs in `static/og/<lang>/`, drawn with Playwright by `bun run og`; run it after a bench changes results (a unit test fails when a page has no card).

It deploys as a Cloudflare Worker serving static assets (`wrangler.jsonc`, no bindings or secrets) on its own custom domain, `saitobench.azvya.dev`. The header and footer are the headless `NetworkHeader` and `NetworkFooter` from [azvya-network](https://github.com/azvyae/azvya-network) with Saitobench's own skin; the look is Saitobench's own design system ([DESIGN.md](DESIGN.md)).

## Contribute

1. Put the app in `frameworks/<id>/` following [docs/CONTRACT.md](docs/CONTRACT.md).
2. `bun run bench <id>`.
3. Open a pull request with the updated `benchmarks/<id>.md`, and say in the description where the app's source lives.
