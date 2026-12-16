# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

SvelteKit with `adapter-static` (every page prerendered from `benchmarks/*.md`), Bun as runtime and package manager. Deployed as a Cloudflare Worker serving static assets on its own address, `https://saitobench.azvya.dev`, connected to the GitHub repo so each merge to `main` redeploys. The repo must stay wrangler-safe (a `wrangler.jsonc` that deploys static assets with no secrets in git).

## Users

- **Vibe coders** who build apps by prompting a coding assistant and usually let it choose the stack. Most never look at that choice, though it decides how much traffic one small server holds and what hosting costs, and it is the hardest thing to change once the app works. saitobench gives them the numbers to name a framework in their first prompt. They search for things like "best tech stack for vibe coding" or "tech stack vibe coding".
- **Developers choosing a web framework** for a new project, who want to see how Laravel (PHP, plus its Rust and Go ports), TanStack Start, Vite + Svelte, SvelteKit (on Node, on Bun and on Bun with ISR) and Next.js compare under the same load before they commit. Many arrive from a search like "SvelteKit vs Next.js": each pair has its own head-to-head page with the numbers side by side and the verdict written out, in English and Indonesian.
- **Contributors** who rerun the suite on a newer framework version and open a pull request with the updated markdown result.

## Product Purpose

saitobench (site bench) is an open source benchmark of web frameworks for picking the tech stack an app runs on, written first for vibe coders who let an assistant pick it. Every framework runs in its own Docker image, capped at 2 CPU and 2 GB RAM, and is loaded by `oha` (4 threads, 4 GB) at concurrency 64, 512 and 1024. The suite measures RPS, p50/p90/p99 latency, CPU and memory for: GET user by id, POST user, JSON serialization, JSON deserialization and a heavy compute route. There is no database: each app keeps its data in memory so the framework, not a DB, is what gets measured. A separate browser test measures client-side processing cost to show which UIs are heavy and which are light.

Each run overwrites a markdown file in `benchmarks/`; the site is a static build of those files, with comparison charts. Success is a developer finding the comparison they need in seconds and trusting how it was measured.

## Guides

Ten landing pages answer the searches a reader types before picking a stack, each in Indonesian at `/guides/<slug>/` and in English at `/en/guides/<slug>/` (one slug for both languages, as every Saitobench address), with a hub at `/guides/` that links them all. Footer link: Benchmark > Guides.

| Slug | Search it answers (en / id) | Reads from the results |
| --- | --- | --- |
| `tech-stack-for-vibe-coding` | best tech stack for vibe coding / tech stack vibe coding | Serialize RPS, peak memory, Serialize RPS per MB |
| `fastest-web-framework` | fastest web framework 2026 / framework tercepat | geometric mean RPS of the three routes (ISR left out), RPS per route, Serialize p99 |
| `framework-for-saas` | best framework for saas / framework terbaik untuk saas | Serialize RPS, the Process row (errors first), peak memory, SSR p99 (ISR left out) |
| `bun-vs-node` | bun vs node performance / bun vs node | Node and Bun stacks only (by `runtime`): Serialize RPS, peak memory, RPS per busy core; verdict from the SvelteKit Node vs Bun head-to-head |
| `small-server-capacity` | how much traffic can a small server handle / server kecil kuat berapa user | SSR RPS and per minute, errors, peak memory, RPS per busy core, the Serialize row |
| `laravel-vs-node` | laravel vs node js / laravel atau node js | Laravel on PHP, its Rust and Go ports and the Node stacks: Serialize and SSR RPS, peak memory |
| `framework-for-web-apps` | best framework for web app / framework terbaik untuk membuat website | SSR RPS (ISR left out), the SSR row, client total, Process RPS |
| `fastest-frontend-framework` | fastest frontend framework / framework frontend paling ringan | client total, each client action, JavaScript size |
| `web-framework-benchmark` | web framework benchmark 2026 / benchmark framework web | each result's version, runtime, date, duration and host; SSR RPS; the rerun commands |
| `coding-assistant-stack-prompt` | what to tell your coding assistant about the stack / prompt tech stack untuk vibe coding | a first prompt naming the stack with the most Serialize RPS per MB among those with no failed request, with its version and runtime |

- The topics, their panels and the verdict logic live in `src/lib/results/guides.ts`; the sentences in `messages/*.json` (`guide_*`); the hand-written copy (hero, sections, how it works, FAQ, related anchors) in `src/lib/i18n/guides.ts`. The copy never states a result, so a rerun can't make it wrong.
- Every page has its own title, description, OG card (`guides`, `guide-<slug>`), hreflang alternates, TechArticle, FAQPage and BreadcrumbList JSON-LD, and sits in the sitemap with the later of its latest run and `GUIDES_UPDATED` as lastmod.
- Guides link three to five other guides and the relevant head-to-head pages; they never repeat a head-to-head page's route-by-route story.
- `tests/unit/guides.test.ts` checks both languages exist, an FAQ, at least 300 words of body per page, under 60% shared three-word phrasing between any two pages, unique titles and descriptions, the sitemap entries and the cards.

## Positioning

Same hardware limits, same three routes, same load generator for every framework, and every result is a plain markdown file in the repo, so anyone can rerun it and update it by pull request.

## Operating Context

- `frameworks/` holds one folder per framework app with its own Dockerfile; everything inside it is gitignored except `frameworks/.keepme`.
- `benchmarks/` holds the markdown results, overwritten automatically after each run and committed.
- Readers arrive from search, social posts and READMEs, often comparing two frameworks they already shortlisted.

## Capabilities and Constraints

- Metrics: RPS, p50, p90, p99 latency, CPU usage, memory usage, client-side processing cost.
- Concurrency levels: 64, 512, 1024.
- Site copy in English and Bahasa Indonesia (two locales from the start). Indonesian uses "kamu".
- Open decisions: exact client-side test method, license.

## Brand Commitments

- Name: **Saitobench** (サイトベンチ, "site bench"), written capitalised in copy; the logo lockup sets it lowercase.
- Visual reference the user made binding: Japanese retro screenprint posters, two inks (red and navy) on paper, halftone dots, grid paper, heavy katakana display type, rounded callout labels, leader lines to circular detail callouts, comic burst lettering, thick navy bars with cream text. Motion style was delegated to the designer.
- Its own address and its own design system (decided 2026-12-16): every Azvya.dev product is its own website, Worker and repo. Saitobench lives at `https://saitobench.azvya.dev` and wears the screenprint system above (DESIGN.md), not the shared print-poster look it wore from 2026-12-09, which is Dot Dev Studio's.

## Evidence on Hand

No benchmark results exist yet. Any numbers shown before the first real run are sample data and must be labeled as such. No testimonials, users or press.

## Product Principles

1. Show the method next to the number: hardware caps, concurrency and framework version travel with every result.
2. Fair to every framework: same scale and the same marks for everyone. In a bar comparison only the highest value prints solid red; every other bar is red hatch.
3. Markdown is the source; the site never holds data the repo doesn't.
4. Easy to contribute: a reader should see how to rerun a benchmark and send a PR.

## Accessibility & Inclusion

Charts must stay readable without color (labels and patterns, not hue alone) and have a table equivalent.
