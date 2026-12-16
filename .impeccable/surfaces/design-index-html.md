---
version: 1
slug: "design-index-html"
primary_target: "design/index.html"
related_targets: []
---

# Design system specimen

Scope: `design/index.html`, the living specimen of the saitobench design system (tokens, type, components, chart grammar, motion). Mode: Read for result pages, with the home masthead allowed Persuade energy. Code-first: no image generation on this machine.

Audience: developers comparing frameworks; contributors adding results. Content shown is sample data, labeled as such.

## Direction contract

THESIS: A benchmark result printed as a two-ink screenprint spec sheet, the kind a Japanese import shop pins beside the product. Refuses the category default of a dark dashboard with neon lines and KPI tiles.

OWN-WORLD: Cream poster stock, red ink and navy ink, nothing else; tints only by halftone dot and hatching, never by opacity washes. Navy grid-paper ground in the frame, thick navy bars with cream lettering, rounded pill callouts with heavy navy outlines, circle detail callouts tied to the data by leader lines, a comic burst for the hero and the closing call, katakana set huge in Dela Gothic One beside the Latin.

STORY: Reader sees which framework handled each route at each concurrency, reads p50/p90/p99 and resource use with the method (2 CPU, 2 GB, oha 4 threads) stamped next to it, and finds how to rerun and send a PR.

FIRST VIEWPORT: Navy masthead bar with the saitobench pill and サイトベンチ in red; below, grid-paper plate with a huge katakana column left, the RPS chart for one route at c=512 right, a callout circle with leader line from the chart scale explaining the 2 CPU / 2 GB cap (the p99 callout lives on the latency chart); concurrency pills and route selector above the chart as the primary controls.

FORM: Screenprint spec sheet, pinned by the user's reference posters. seed: none (pinned) First surface pinned by the request: "Ada folder benchmarks/ ... nanti webnya bakal bikin full static page dari benchmark2 ini ... Kita bisa tampilin grafik compare dll juga" and "Bikin design systemnya dulu". World pinned: "Japanese retro screenprint posters: two-ink red + navy on cream, halftone dots, grid paper, bold katakana display type, rounded callout labels, comic burst, leader lines to circular callouts, thick navy bars with cream text."

MOTION: Squeegee pull. Ink layers arrive by a left-to-right clip-path wipe (a print pass), bars pull in staggered and capped; the burst pops in two stepped frames; changing concurrency re-pulls bars from their current length. Reduced motion shows everything printed.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
