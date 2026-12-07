# saitobench · AGENTS.md

Open source web framework benchmark: a Bun runner (`scripts/bench.ts`) loads each framework app with oha in Docker and writes `benchmarks/<id>.md`; a SvelteKit static site renders those files with charts. Product: `PRODUCT.md`. Visual system: `DESIGN.md` (specimen in `design/`). App contract: `docs/CONTRACT.md`.

## Reporting
After finishing a task, reply with only two short sections: **Done** and **Manual steps** (or "None").

## Commands
```
bun install
bun run dev | build | preview
bun run lint | format          # biome
bun run check                  # svelte-check (heavy: ask first)
bun test tests                 # unit tests
bun run bench [ids…]           # needs Docker; overwrites benchmarks/<id>.md
bun run bench:verify <id>      # contract check, no load
bun run ci                     # lint + check + test + build
```
Wrangler API calls need real Node: `node node_modules/wrangler/bin/wrangler.js …`.

## Rules
- `src/lib/bench/contract.ts` is the single source for frameworks, routes, payloads, limits and reference answers; `docs/CONTRACT.md` describes the same contract for people and must change with it.
- `src/lib/results/markdown.ts` both writes and reads result files; keep `toMarkdown` and `parseResult` in step and covered by `tests/unit/markdown.test.ts`.
- The site holds no data the repo doesn't: everything comes from `benchmarks/*.md` at build time.
- `frameworks/*` stays gitignored except `.keepme`.
- Styles come from the design system (`src/lib/styles/`, copied from `design/`): two inks on paper, tints only by halftone or hatch, red text uses `--sb-red-press`. Motion runs only under `.sb-motion` (set before paint unless reduced motion is on or `?still` is in the URL).
- Copy in English and Indonesian ("kamu") in `src/lib/i18n/strings.ts`. No persona openings, no jokes in brackets.
- Kit 3: config lives in `vite.config.ts`; aliases `#lib/…`, `#src/…` with `.js` extensions.
- Commits only when asked.
