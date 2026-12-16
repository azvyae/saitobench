# saitobench · AGENTS.md

Open source web framework benchmark, written for vibe coders picking a tech stack: a Bun runner (`scripts/bench.ts`) loads each framework app with oha in Docker and writes `benchmarks/<id>.md`; a SvelteKit static site renders those files with charts. Product: `PRODUCT.md`. Visual system: `DESIGN.md` (Saitobench's own, specimen in `design/`). Address: `https://saitobench.azvya.dev` (its own Worker, `wrangler.jsonc`). App contract: `docs/CONTRACT.md`.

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
bun run og                     # redraw static/og/<lang>/*.png (Playwright); after every bench
bun run ci                     # lint + check + test + build
```
Wrangler API calls need real Node: `node node_modules/wrangler/bin/wrangler.js …`.

## Rules
- `src/lib/bench/contract.ts` is the single source for frameworks, routes, payloads, limits and reference answers; `docs/CONTRACT.md` describes the same contract for people and must change with it.
- `src/lib/results/markdown.ts` both writes and reads result files; keep `toMarkdown` and `parseResult` in step and covered by `tests/unit/markdown.test.ts`.
- The site holds no data the repo doesn't: everything comes from `benchmarks/*.md` at build time.
- `frameworks/*` stays gitignored except `.keepme`.
- Styles come from Saitobench's own design system (`src/lib/styles/`, copied from `design/`, imported by `src/routes/+layout.svelte`): two inks on paper, tints only by halftone or hatch, red text uses `--sb-red-press`. Never import `azvya-network/brand.css`, `azvya-network/brand/network.css` or `azvya-network/brand/*` (that look is Dot Dev Studio's); from azvya-network the site takes only the headless `NetworkHeader` and `NetworkFooter` with `layout.css`, the product list, `locale` and `hydrate`, and skins the header and footer itself (`azn-*` rules in `site.css`). No Tailwind. Write the name as **Saitobench** in copy; the logo lockup (`sb-logo`) sets it lowercase in Dela Gothic One beside サイトベンチ. Motion runs only under `.sb-motion` (set before paint unless reduced motion is on or `?still` is in the URL).
- i18n is Paraglide (`project.inlang`, `paraglide.config.ts`): UI and head-to-head copy in `messages/en.json` and `messages/id.json` ("kamu"), compiled into the gitignored `src/lib/paraglide` (`bun run paraglide` outside Vite). Long-form home copy stays in `src/lib/i18n/home.ts`, framework notes in `src/lib/i18n/frameworks.ts`. No persona openings, no jokes in brackets.
- URLs: the site is `https://saitobench.azvya.dev` (`ORIGIN` in `#lib/site`). Indonesian pages sit at the root without a prefix (`/`, `/benchmarks/`, `/<a>-vs-<b>/`), English pages under `/en/…` (routes live once under `src/routes`, `src/hooks.ts` reroutes English), the app's files at `/_app`, `/fonts`, `/og`, `/sitemap.xml`, `/robots.txt`. Build links with `hrefOf()` from `#lib/site`, never by hand. Links to azvya.dev and to other products are full URLs taken from azvya-network. The old `azvya.dev/saitobench/…` addresses are redirected by the azvya.dev Worker, not here.
- Every page sets its head through `src/lib/components/Seo.svelte` (title, description, canonical, hreflang, Open Graph, Twitter) with a card from `src/lib/results/og.ts`; a new page needs a card there and `bun run og`.
- The language cookie is `AZVYA_LOCALE`, the name every azvya.dev product uses (`azvya-network/locale`; each product is its own host, so each site keeps its own choice); `paraglide.config.ts` spells it out because Vite loads that file under Node. Language links call `rememberLocale()`.
- Lighthouse is 100 in all four categories on every page; keep it there. The stylesheet is inlined (`inlineStyleThreshold`), the five above-the-fold fonts are preloaded in `src/app.html` (every file in `static/fonts/` is subset with fonttools `pyftsubset`: no hinting, layout features `kern,liga,calt,ccmp,locl,mark,mkmk,rlig,rvrn,tnum`, Martian Mono pinned to wght 300–800; a new font gets the same treatment), no script is preloaded and the app starts one frame after the first paint (`deferHydration` from `azvya-network/hydrate`, applied in `hooks.server.ts`), the URLPattern polyfill loads only where the browser lacks it (`vite.config.ts`), and nothing heavy runs at module load (the contract's reference answers are computed on first use). Below-the-fold `.spec` sections use `content-visibility: auto`. Check with `bunx lighthouse` against `wrangler dev` on the build, median of three runs.
- Head-to-head pages: verdict logic in `src/lib/results/headtohead.ts`, sentence choice in `story.ts`, sitemap in `sitemap.ts`; all covered by `tests/unit/headtohead.test.ts`.
- Kit 3: config lives in `vite.config.ts`. Import `src/lib` code with `#lib/…` and no extension (a `package.json` subpath import, repeated in `tsconfig.json` `paths` for Bun), as in PingPolls; Paraglide's generated `#lib/paraglide/*.js` keeps its extension. There is no `#src`: import other code relatively. Plain exported functions, constants and types; no namespaces, static-container classes or barrel files.
- Commits only when asked.
