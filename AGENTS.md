# saitobench · AGENTS.md

Open source web framework benchmark, written for vibe coders picking a tech stack: a Bun runner (`scripts/bench.ts`) loads each framework app with oha in Docker and writes `benchmarks/<id>.md`; a SvelteKit static site renders those files with charts. Product: `PRODUCT.md`. Visual system: `DESIGN.md` (the shared Azvya.dev design system from azvya-network). App contract: `docs/CONTRACT.md`.

## Reporting
After finishing a task, reply with only two short sections: **Done** and **Manual steps** (or "None").

## Commands
```
bun install
bun run dev | build | preview
bun run lint | format          # biome
bun run check                  # svelte-check (heavy: ask first)
bun run test                   # compile messages, then unit tests
bun run paraglide              # compile messages/*.json into src/lib/paraglide
bun run bench [ids…]           # needs Docker; overwrites benchmarks/<id>.md
bun run bench:verify <id>      # contract check, no load
bun run og                     # redraw static/saitobench/og/<lang>/*.png (Playwright); after every bench
bun run ci                     # lint + check + test + build
```
Wrangler API calls need real Node: `node node_modules/wrangler/bin/wrangler.js …`.

## Rules
- `src/lib/bench/contract.ts` is the single source for frameworks, routes, payloads, limits and reference answers; `docs/CONTRACT.md` describes the same contract for people and must change with it.
- `src/lib/results/markdown.ts` both writes and reads result files; keep `toMarkdown` and `parseResult` in step and covered by `tests/unit/markdown.test.ts`.
- The site holds no data the repo doesn't: everything comes from `benchmarks/*.md` at build time.
- `frameworks/*` stays gitignored except `.keepme`.
- Styles come from the shared Azvya.dev design system (`azvya-network/brand.css`, Tailwind 4, imported by `src/app.css`); Saitobench's own pieces in `src/lib/styles/` use only its tokens, through the `--sb-*` names in `tokens.css`. Write the name as **Saitobench** in copy (the wordmark is `SaitobenchLogo.svelte`, never live type). Motion is stepped and runs only under `.sb-motion` (set before paint unless reduced motion is on or `?still` is in the URL).
- i18n is Paraglide (`project.inlang`, `paraglide.config.ts`): UI and head-to-head copy in `messages/en.json` and `messages/id.json` ("kamu"), compiled into the gitignored `src/lib/paraglide` (`bun run paraglide` outside Vite). Long-form home copy stays in `src/lib/i18n/home.ts`, framework notes in `src/lib/i18n/frameworks.ts`. No persona openings, no jokes in brackets.
- URLs: Indonesian pages at `/saitobench/…` without a prefix, English pages at `/en/saitobench/…` (routes live once under `src/routes/saitobench`, `src/hooks.ts` reroutes English), the app's files under `/saitobench/` (`appDir: saitobench/_app`, `static/saitobench/`). Build links with `hrefOf()` from `#lib/site`, never by hand.
- Every page sets its head through `src/lib/components/Seo.svelte` (title, description, canonical, hreflang, Open Graph, Twitter) with a card from `src/lib/results/og.ts`; a new page needs a card there and `bun run og`.
- The language cookie is `AZVYA_LOCALE`, shared with every azvya.dev product (`azvya-network/locale`); `paraglide.config.ts` spells it out because Vite loads that file under Node. Language links call `rememberLocale()`.
- Lighthouse is 100 in all four categories on every page; keep it there. The stylesheet is inlined (`inlineStyleThreshold`), Archivo Black and Archivo 400 are preloaded in `src/app.html` (the files in `static/saitobench/fonts/` are Dot Dev Studio's latin subsets with hashed names; a new font gets the same fonttools `pyftsubset` treatment: no hinting, layout features `kern,liga,calt,ccmp,locl,mark,mkmk,rlig,rvrn,tnum`), no script is preloaded and the app starts one frame after the first paint (`deferHydration` from `azvya-network/hydrate`, applied in `hooks.server.ts`), the URLPattern polyfill loads only where the browser lacks it (`vite.config.ts`), and nothing heavy runs at module load (the contract's reference answers are computed on first use). Below-the-fold `.spec` sections use `content-visibility: auto`. Check with `bunx lighthouse` against `wrangler dev` on the build, median of three runs.
- Head-to-head pages: verdict logic in `src/lib/results/headtohead.ts`, sentence choice in `story.ts`, sitemap in `sitemap.ts`; all covered by `tests/unit/headtohead.test.ts`.
- Kit 3: config lives in `vite.config.ts`. Import `src/lib` code with `#lib/…` and no extension (a `package.json` subpath import, repeated in `tsconfig.json` `paths` for Bun), as in PingPolls; Paraglide's generated `#lib/paraglide/*.js` keeps its extension. There is no `#src`: import other code relatively. Plain exported functions, constants and types; no namespaces, static-container classes or barrel files.
- Commits only when asked.
