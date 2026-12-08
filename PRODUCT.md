# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

SvelteKit with `adapter-static` (every page prerendered from `benchmarks/*.md`), Bun as runtime and package manager. Deployed later as a Cloudflare Worker serving static assets, connected to the GitHub repo so each merge to `main` redeploys. The repo must stay wrangler-safe (a `wrangler.jsonc` that deploys static assets with no secrets in git).

## Users

- **Vibe coders** who build apps by prompting a coding assistant and usually let it choose the stack. Most never look at that choice, though it decides how much traffic one small server holds and what hosting costs, and it is the hardest thing to change once the app works. saitobench gives them the numbers to name a framework in their first prompt. They search for things like "best tech stack for vibe coding" or "tech stack vibe coding".
- **Developers choosing a web framework** for a new project, who want to see how Laravel (PHP, plus its Rust and Go ports), TanStack Start, Vite + Svelte, SvelteKit (on Node, on Bun and on Bun with ISR) and Next.js compare under the same load before they commit. Many arrive from a search like "SvelteKit vs Next.js": each pair has its own head-to-head page with the numbers side by side and the verdict written out, in English and Indonesian.
- **Contributors** who rerun the suite on a newer framework version and open a pull request with the updated markdown result.

## Product Purpose

saitobench (site bench) is an open source benchmark of web frameworks for picking the tech stack an app runs on, written first for vibe coders who let an assistant pick it. Every framework runs in its own Docker image, capped at 2 CPU and 2 GB RAM, and is loaded by `oha` (4 threads, 4 GB) at concurrency 64, 512 and 1024. The suite measures RPS, p50/p90/p99 latency, CPU and memory for: GET user by id, POST user, JSON serialization, JSON deserialization and a heavy compute route. There is no database: each app keeps its data in memory so the framework, not a DB, is what gets measured. A separate browser test measures client-side processing cost to show which UIs are heavy and which are light.

Each run overwrites a markdown file in `benchmarks/`; the site is a static build of those files, with comparison charts. Success is a developer finding the comparison they need in seconds and trusting how it was measured.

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
- Open decisions: exact client-side test method, license, domain.

## Brand Commitments

- Name: **saitobench** (サイトベンチ, "site bench").
- Visual reference the user made binding: Japanese retro screenprint posters, two inks (red and navy) on paper, halftone dots, grid paper, heavy katakana display type, rounded callout labels, leader lines to circular detail callouts, comic burst lettering, thick navy bars with cream text. Motion style was delegated to the designer.

## Evidence on Hand

No benchmark results exist yet. Any numbers shown before the first real run are sample data and must be labeled as such. No testimonials, users or press.

## Product Principles

1. Show the method next to the number: hardware caps, concurrency and framework version travel with every result.
2. Fair to every framework: same scale and the same marks for everyone. In a bar comparison only the highest value prints solid red; every other bar is red hatch.
3. Markdown is the source; the site never holds data the repo doesn't.
4. Easy to contribute: a reader should see how to rerun a benchmark and send a PR.

## Accessibility & Inclusion

Charts must stay readable without color (labels and patterns, not hue alone) and have a table equivalent.
