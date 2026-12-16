---
name: saitobench
description: An open source web framework benchmark, printed as a two-ink screenprint spec sheet.
colors:
  paper: "#f4ecd8"
  paper-deep: "#ebe0c6"
  navy: "#1d2a6e"
  navy-press: "#121c52"
  ink-soft: "#3c4682"
  red: "#e0333c"
  red-press: "#c4222c"
  red-deep: "#a81a24"
  overprint: "#3a1640"
typography:
  kana-display:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(4.5rem, 2rem + 10vw, 11rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  display:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3.8vw, 4.25rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(1.875rem, 1.3rem + 2.2vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "M PLUS Rounded 1c, Zen Kaku Gothic New, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.05em"
  data:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 800
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
rounded:
  tag: "8px"
  plate: "14px"
  pill: "999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  "8": "4.5rem"
  "9": "7rem"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.95em 1.5em 0.9em"
  button-primary-hover:
    backgroundColor: "{colors.navy-press}"
    textColor: "{colors.paper}"
  button-red:
    backgroundColor: "{colors.red-press}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.95em 1.5em 0.9em"
  button-red-hover:
    backgroundColor: "{colors.red-deep}"
    textColor: "{colors.paper}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.95em 1.5em 0.9em"
  button-disabled:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.pill}"
  pill:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.6em 1.1em 0.55em"
  pill-red:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.red-press}"
    rounded: "{rounded.pill}"
  pill-solid:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
  segmented-option-selected:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0.5em 0.95em 0.45em"
  segmented-ink-option-selected:
    backgroundColor: "{colors.red-press}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
  masthead:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
  plate:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.plate}"
  table-head:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
  code-block:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.data}"
    rounded: "{rounded.plate}"
    padding: "1rem 1.5rem"
  callout-circle:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    size: "8.5rem"
  stamp:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.red-press}"
    rounded: "{rounded.tag}"
    padding: "0.45em 0.8em 0.4em"
---

# Design System: Saitobench

## Overview

**Creative North Star: "The Import-Shop Spec Sheet"**

Every result is a two-ink screenprint pinned beside the product: cream poster stock, navy ink and red ink, nothing else. Lighter values come from the screen (a halftone dot or a 45° hatch of the same ink), never from opacity. Thick navy bars carry cream lettering, rounded pills carry labels, circle callouts on leader lines explain the number they point at, and katakana in Dela Gothic One stands huge beside the Latin. The system refuses the benchmark category default of a dark dashboard with neon lines and KPI tiles.

**The system lives in CSS, and the app carries it.** `design/tokens.css` (every `--sb-*` token and the `@font-face` rules for the self-hosted fonts in `design/fonts/`) and `design/saitobench.css` (every `sb-` component, base element styles and the motion keyframes) are the source of the system. The SvelteKit app carries the same two files in `src/lib/styles/` (font URLs under `/fonts/`, the subset files in `static/fonts/`) and `src/routes/+layout.svelte` imports them in that order, then `azvya-network/layout.css` and `src/lib/styles/site.css` (page layout and the header and footer skin); change a value in `design/` and in `src/lib/styles/` in the same change. `design/specimen.css` is layout for the specimen page only and is not part of the system. `design/specimen.js` holds sample data and specimen wiring; the app ports its chart, leader-line and motion logic into components. This document describes those files; where it and they disagree, fix one in the same change.

**Saitobench's own system, on its own address.** Every Azvya.dev product is its own website with its own design system (decided 2026-12-16); this one belongs to Saitobench at `https://saitobench.azvya.dev`. From 2026-12-09 to 2026-12-16 the site wore the shared print-poster look (Archivo Black, Archivo, Space Mono, the red balloon); that look is Dot Dev Studio's now. Nothing here imports `azvya-network/brand.css`, `azvya-network/brand/network.css` or the `azvya-network/brand/*` components, and there is no Tailwind.

Light mode only (`color-scheme: light`, cream ground everywhere). The copy is bilingual from the start: English and Bahasa Indonesia, Indonesian addressing the reader as "kamu".

**Key Characteristics:**
- Two inks on cream; tints only by halftone and hatch screens.
- Text never prints on a screen. A screened surface that carries words gives them a paper patch; hover and selected states that carry text are solid navy with cream text.
- Seven framework series as print treatments, none reserved for a winner.
- Bars for amounts, a range mark for latency, a table under every chart.
- Flat: depth is the ink rule, the overprint and misregistration, never a cast shadow.
- Motion is one idea, the squeegee pull; still and reduced motion print everything.

## Colors

Two inks and one paper, with press variants for state and legibility.

### Primary
- **Navy Ink** (`navy`): text, rules, plate borders, bars, the masthead, table heads, code blocks, the selected segment. 11.1:1 on paper.
- **Navy Press** (`navy-press`): the hover/pressed state of navy fills (button hover, ink segmented hover). State only.

### Secondary
- **Poster Red** (`red`): fills and large display only. Bursts, solid series 2, the red screen and red hatch, the latency whisker, leader-line anchor dots, focus outlines, selection, red pill borders and the huge katakana.
- **Red Press** (`red-press`): every small red text and every red surface that has cream text on it. Red pills' text, callout labels, the sample stamp, p99 numbers, link hover, the logo's kana block, the red button, the ink segmented control's selected option, the closing burst. 4.9:1 on paper.
- **Red Deep** (`red-deep`): hover state of red-press fills (red button hover). State only.

### Neutral
- **Poster Cream** (`paper`): the ground of every page, plate, pill, callout and table; also the text colour on ink (`--sb-on-ink`).
- **Deep Stock** (`paper-deep`): a heavier stock, not a tint. Table row hover, disabled button ground, scrollbar track.
- **Soft Navy** (`ink-soft`): secondary small text only (units, axis ticks, framework versions, latency figures, disabled text). 7.3:1 on paper. It exists because a screened tint is illegible at text sizes; it is never a fill.
- **Overprint** (`overprint`): what red over navy produces. Defined and shown as a swatch; no component paints it as a fill on its own.

### Named Rules
**The Two-Ink Rule.** Only navy and red ink on cream stock. A lighter value is a screen of the same ink (`--sb-screen-navy`, `--sb-screen-navy-heavy`, `--sb-screen-red`: 5px dot; `--sb-hatch-navy`, `--sb-hatch-red`: 45°, 2px line in 6px), laid over `paper`. Never `opacity`, `rgba()` washes or `color-mix` tints of the inks.

**The Red-Press Rule.** Any red text smaller than display size, and any red area with cream text on it, uses `red-press` (#C4222C). `red` (#E0333C) is for fills, lines and large display type only.

## Typography

**Display Font:** Dela Gothic One (latin, latin-ext and a katakana subset), falling back to Zen Kaku Gothic New
**Label Font:** M PLUS Rounded 1c 800
**Body Font:** Zen Kaku Gothic New (400, 500, 700, 900)
**Data Font:** Martian Mono (variable 300 to 800)

**Character:** Four faces, one job each. Dela Gothic One is the poster voice for katakana and headings; M PLUS Rounded sets the rounded-label uppercase; Zen Kaku Gothic New is the reading face for English and Indonesian; Martian Mono sets every measured number in tabular figures. All are self-hosted woff2 with `font-display: swap`.

### Hierarchy
- **Kana display** (Dela 400, `--sb-text-kana`, line-height 0.92, -0.04em): the katakana column, set vertical (`writing-mode: vertical-rl`, upright) in red, horizontal at narrow widths. Decorative (`aria-hidden`), `lang="ja"`.
- **Display** (Dela 400, `--sb-text-3xl`, 1.05, -0.01em): page headings (h1), balanced wrap.
- **Headline** (Dela 400, `--sb-text-2xl`, 1.05): section headings (h2).
- **Title** (Dela 400, `--sb-text-lg` 1.25rem, 1.15): chart titles and table captions.
- **Body** (Zen Kaku 400, `--sb-text-base` 1.0625rem, 1.6): reading text, max `--sb-measure` (68ch), `text-wrap: pretty`. Units under chart titles use body at `--sb-text-xs` in soft navy.
- **Label** (M PLUS Rounded 800, `--sb-text-sm`, 0.05 to 0.08em, uppercase): pills, buttons, nav, table heads, stamp, callout labels.
- **Data** (Martian Mono, tabular-nums, -0.02em): bar values (800), method strip, segmented concurrency options, table cells, code, axis ticks.

### Named Rules
**The Measured-Number Rule.** Every measured number (RPS, ms, %, MB, concurrency) is set in Martian Mono with tabular figures. Names stay in the label face.

## Layout

Content sits in a 78rem column with `--sb-space-5` gutters; the scale is a 4px base (`--sb-space-1` to `--sb-space-9`) with generous poster margins. Grid paper (`sb-gridpaper`, 32px navy dotted grid) is the ground for frames and first viewports only, never under reading text. Results sit inside plates. The specimen's first viewport sets the kana column left of the chart plate, with controls (route, concurrency) above the chart as the primary controls.

Chart rows are a two-column grid: framework tag in `minmax(8.5rem, 11rem)`, track in the rest. Every track and axis reserves `--sb-label-room` (default 5.5rem) at its end so a bar at 100% of the scale never pushes its value label out.

Below 56rem the observed behaviour is: masthead wraps with nav on its own row, the kana column turns horizontal, the hero burst is hidden, chart rows stack (tag above track), every other axis tick hides, callouts shrink to 6.75rem and drop their icon, and label room drops to 4.5rem in the hero plate. Below 30rem the logo and ink segmented labels tighten. These rules currently live in `specimen.css`; the app must carry the component-level ones (masthead, rows, axis, callout).

## Elevation & Depth

Flat. Nothing casts a shadow. Depth comes from printing: heavy ink rules (`--sb-rule` 2.5px, `--sb-rule-heavy` 5px, `--sb-rule-hair` 1px), navy bars over cream, screens over paper, and misregistration.

### Named Rules
**The Misregistration Rule.** The one offset is the navy plate printed out of register behind the red katakana (`text-shadow: 0.035em 0.03em 0` navy). It belongs to kana display only; no `box-shadow` anywhere.

**The Press-Down Rule.** A pressed button moves down 1px (`translate: 0 1px`), like ink under a squeegee. That is the whole active state.

## Shapes

Three radii from the poster's labels and frames: pill (999px) for buttons, pills, segmented controls, the logo lockup and the rounded end of bars; plate (14px) for plates, table frames and code blocks; tag (8px) for stamps, method chips, text boxes and focus outlines. Bars are square at the axis and rounded at their value end. Circles are reserved for callouts, the p50 dot and leader anchors. The burst is a 28-point star polygon. The sample stamp sits rotated -4°, double-ruled.

## Components

### Buttons
- **Shape:** pill, 2.5px ink border, label type, uppercase, optional 1.15em inline SVG icon.
- **Primary:** navy with cream text; hover navy-press.
- **Red:** red-press with cream text; hover red-deep. For the closing call and "run it yourself".
- **Outline:** cream with navy text; hover is solid navy with cream text.
- **Disabled:** deep stock, soft navy text, dashed soft navy border, no press.
- **Focus:** 2.5px red outline, 3px offset, tag radius (global `:focus-visible`).

### Pills, tags and stamp
- **Pill:** cream, navy 2.5px border, navy label. `--red` swaps to red border with red-press text; `--solid` is navy with cream text.
- **Framework tag:** a 1.05em swatch carrying the series treatment, the name in label type, the version in data type at xs in soft navy.
- **Sample stamp:** red-press label text, red border plus a 1.5px red outline 2px out, サンプル in Dela above "Sample data", rotated -4°.

### Segmented control
Pill-bordered fieldset of radio options (concurrency, route, locale). Options in data type (or label type with `--label`); hover is solid navy with cream text, as checked is. `--ink` inverts it for the masthead: navy ground, cream border and text, checked in red-press. `--wrap` lets long option sets wrap with a 1.4rem radius.

### Navigation (masthead)
A thick navy bar with a 5px red rule under it. Logo lockup left (cream pill with "saitobench" in Dela, red-press block with サイトベンチ), uppercase label links in cream that take a red underline on hover and `aria-current`, and the ink segmented EN/ID switch.

### Header and footer in the app
The app's header and footer are the headless `NetworkHeader` and `NetworkFooter` from `azvya-network` (structure from `azvya-network/layout.css` only), wearing this system through the `azn-*` rules in `src/lib/styles/site.css`. The header is a printed plate floating centred over the page: cream ground, 5px navy rule, plate radius, the logo lockup, uppercase label triggers, dropdown panels on the same plate, and the red pill button to the benchmarks. The footer is a navy band with cream label columns (Saitobench's own, then the network's Products, Contact and Legal) and the language switch in its base row. The package supplies the product list and the links (each product on its own address); it supplies no colour, type or component style here.

### Logo and icon
The lockup is live type: "saitobench" in Dela Gothic One on a cream pill, サイトベンチ on a red-press block (`sb-logo`, `sb-logo__name`, `sb-logo__kana`). In running copy the name is written **Saitobench**. The icon (`static/favicon.svg`) is a navy rounded square with a cream bar over a longer red bar.

### Social preview cards
`bun run og` draws every 1200×630 card (`scripts/og.ts`) on grid paper: an M PLUS Rounded kicker in red-press, the title in Dela, the line on a red-press pill with a navy border and offset plate, a red halftone circle top right, and a navy bar with "saitobench" in Dela and the address `saitobench.azvya.dev` in Martian Mono. The offset plate on the pill belongs to the cards only.

### Method strip
Chips of a navy key (APP, OHA, DB, C, RUN) and a cream value in data type, framed in a 2px navy border at tag radius. It travels next to every result.

### Callout circle with leader line
A cream circle (default 8.5rem) with a 5px navy rule and an inner ring of navy screen, holding a two-ink icon, a data-type value and a red-press label. A leader SVG draws a 2.5px navy line from a data anchor (a chart axis, a p99 figure) to the circle's centre, with a red dot ringed in navy at the anchor. The line is recomputed on render, locale change, resize and font load. One callout per chart at most, explaining the method or a metric, never decorating.

### Burst
A 28-point star (red fill with navy stroke, or red-press with cream stroke on navy) with Dela katakana in cream rotated -8°. **Used only for the hero and the closing call.** Hidden below 56rem in the hero.

### Charts
- **Bars for amounts** (RPS, CPU, memory, client cost): `sb-bar` with the series treatment, 2.5px navy border, value label after the bar in data 800, scale rounded up to a nice maximum with a ruled tick axis, and label room reserved. Unit line under the title says how to read it ("longer bar, more requests served").
- **Latency range mark:** p50 as a navy dot ringed in cream, p50 to p90 as a navy-hatched span, p90 to p99 as a red whisker ending in a red cap, on a dotted navy baseline; figures after it with p99 bold in red-press.
- **Table equivalent under every chart:** `sb-table` in a plate-radius frame, Dela caption that names route, concurrency and "sample data"; navy uppercase label head, data-type cells right-aligned, dotted hair rules, deep-stock row hover.
- **Sample-data stamp** on every chart showing numbers that are not from a real run.
- Charts carry `data-chart`; values for screen readers include the unit in visually hidden text.

### Framework series
Seven print treatments, readable without colour and in grayscale: 1 solid navy, 2 solid red, 3 heavy navy screen, 4 red screen, 5 navy hatch, 6 red hatch, 7 open (cream with the navy border). Assignment follows the suite order in `src/lib/bench/contract.ts` and is the same on every chart; past the seventh framework the treatments repeat, and the name printed beside each tag tells them apart. Comparison bars do not use the series: the highest value is solid red, every other bar red hatch.

### Code block
Navy plate, cream data type at sm, line-height 1.7, plate radius.

### Text box
Cream with a 2.5px navy rule at tag radius: the poster's bordered copy block.

### Motion: the squeegee pull
- **Ink pass:** `[data-pull]` elements wipe in left to right (`clip-path: inset(0 100% 0 0)` to `inset(0)`), `--sb-dur-pull` 620ms on `--sb-ease-pull`, staggered by `--i × --sb-stagger` (45ms).
- **Bar pull:** when a chart scrolls 25% into view it gets `.is-printed`; bars pull from `scaleX(0)` from the left edge with the 45ms stagger, latency parts pull with the ink pass.
- **Re-pull:** changing concurrency or route FLIPs each bar from its current painted width to the new one (420ms, same curve). No re-pull under reduced motion.
- **Burst:** pops in `steps(3, jump-none)` over 240ms (scale 0.55 to 1.12 to 1, -14° to 4° to 0°), delayed via `--delay`.
- **Kana registration settle:** the katakana's navy offset steps from 0.11em to 0.035em in `steps(4)` over 900ms, after a 760ms pull.
- **Feedback** 120ms linear (links, buttons); **state** 220ms on the pull curve (segmented options).
- All animation is gated by `.sb-motion` on the root inside `prefers-reduced-motion: no-preference`. `?still` in the URL and reduced motion leave every element printed and visible.

### Named Rules
**The Fair-Series Rule.** No series treatment, ink, size or callout marks a winner. Sorting is by the metric; styling is by framework only.

**The Method-Travels Rule.** Hardware caps (2 CPU, 2 GB per app; oha 4 threads, 4 GB) and concurrency sit next to every result as a method strip, callout or caption.

## Do's and Don'ts

### Do:
- **Do** import the app's copies of `design/tokens.css` then `design/saitobench.css` (`src/lib/styles/`) and build from `sb-` classes and `--sb-*` tokens.
- **Do** make every lighter value a halftone or hatch screen of navy or red over paper.
- **Do** use `red-press` (#C4222C) for small red text and for red behind cream text; keep `red` (#E0333C) for fills, lines and large display.
- **Do** give each framework its fixed series treatment (1 to 7) everywhere it appears.
- **Do** draw amounts as bars with value labels and reserved label room, latency as p50 dot / p90 hatch / p99 red whisker, and put a table with the same numbers under every chart.
- **Do** stamp sample data with the サンプル stamp and say "sample data" in table captions until a real run exists.
- **Do** tie callout circles to the data with leader lines, and keep them to method and metric explanations.
- **Do** ship every string in English and Bahasa Indonesia; Indonesian says "kamu". Copy is plain and literal: unit lines tell the reader how to read the mark ("longer bar, more requests served", "shorter is lighter"), headings say the measurement ("Latency at 1024 connections"), and the call to contribute names the action ("Rerun it and send a pull request").
- **Do** honour `prefers-reduced-motion` and `?still` by printing everything at rest.

### Don't:
- **Don't** use opacity, `rgba()` or mixed tints of the inks, gradients other than the screen patterns, or a third hue.
- **Don't** cast shadows; the kana misregistration is the only offset.
- **Don't** style any framework as the winner (no gold, no highlight treatment, no burst on a result).
- **Don't** use the burst anywhere but the hero and the closing call.
- **Don't** add dark mode or a dark dashboard ground.
- **Don't** put grid paper under reading text.
- **Don't** animate with springs, bounces or 3D; motion is the pull, the stepped pop and the register settle.
- **Don't** import `azvya-network/brand.css`, `azvya-network/brand/network.css` or the `azvya-network/brand/*` components: that look is Dot Dev Studio's.
