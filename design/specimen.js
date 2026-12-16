// saitobench specimen: sample data, chart rendering, locale switch and the print motion.
// Every number here is SAMPLE data for the design system, not a benchmark result.

const FRAMEWORKS = [
    { id: "laravel-php", name: "Laravel · PHP", series: 1, rps: 4200, mem: 182, client: 38, scale: [1, 1.12, 1.04] },
    { id: "laravel-rust", name: "Laravel · Rust", series: 2, rps: 38000, mem: 41, client: 38, scale: [1, 1.22, 1.2] },
    { id: "laravel-go", name: "Laravel · Go", series: 3, rps: 31000, mem: 63, client: 38, scale: [1, 1.18, 1.13] },
    { id: "tanstack-start", name: "TanStack Start", series: 4, rps: 9800, mem: 214, client: 142, scale: [1, 1.1, 0.97] },
    { id: "vite-svelte", name: "Vite + Svelte", series: 5, rps: 14500, mem: 96, client: 61, scale: [1, 1.14, 1.08] },
    { id: "sveltekit", name: "SvelteKit", series: 6, rps: 11800, mem: 128, client: 74, scale: [1, 1.12, 1.03] },
    { id: "nextjs", name: "Next.js", series: 7, rps: 6100, mem: 301, client: 188, scale: [1, 1.06, 0.92] },
];

const ROUTES = { get: 1, post: 0.84, ser: 0.9, de: 0.79, compute: 0.11 };
const CONCURRENCY = [64, 512, 1024];

function sample(fw, route, c) {
    const ci = CONCURRENCY.indexOf(c);
    const rps = Math.round(fw.rps * ROUTES[route] * fw.scale[ci]);
    const p50 = (c / rps) * 1000;
    const spread = 1.5 + fw.id.length / 14 + ci * 0.35;
    return {
        cpu: Math.min(199, Math.round(120 + (rps % 70) + ci * 9)),
        mem: Math.round(fw.mem * (1 + ci * 0.22)),
        p50,
        p90: p50 * spread,
        p99: p50 * spread * (1.7 + (fw.series % 3) * 0.45),
        rps,
    };
}

const fmt = new Intl.NumberFormat("en-US");
const ms = (v) => (v === 0 ? "0" : v < 10 ? v.toFixed(1) : Math.round(v).toString());

function niceMax(v) {
    const pow = 10 ** Math.floor(Math.log10(v));
    const n = v / pow;
    const step = n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return step * pow;
}

function ticks(max, n = 4) {
    return Array.from({ length: n + 1 }, (_, i) => (max / n) * i);
}

function tag(fw) {
    return `<span class="sb-tag"><span class="sb-tag__swatch" data-series="${fw.series}"></span>${fw.name}</span>`;
}

// FLIP each bar from its current painted length to the new one
function renderBars(el, rows, unit) {
    const max = niceMax(Math.max(...rows.map((r) => r.value)));
    const list = el.querySelector(".sb-chart__rows");
    const before = new Map(
        [...list.querySelectorAll(".sb-bar")].map((b) => [b.dataset.id, b.getBoundingClientRect().width]),
    );
    list.innerHTML = rows
        .map(
            (r, i) => `<li class="sb-row" style="--i:${i}">
                ${tag(r.fw)}
                <div class="sb-track" data-anchor="${r.fw.id}">
                    <div class="sb-bar" data-id="${r.fw.id}" data-series="${r.fw.series}" style="--v:${(r.value / max) * 100}%"></div>
                    <span class="sb-bar__value">${fmt.format(Math.round(r.value))}<span class="sb-visually-hidden"> ${unit}</span></span>
                </div>
            </li>`,
        )
        .join("");
    el.querySelector(".sb-axis__ticks").innerHTML = ticks(max)
        .map((t) => `<span>${fmt.format(t)}</span>`)
        .join("");
    if (!before.size || !motionOk()) return;
    for (const bar of list.querySelectorAll(".sb-bar")) {
        const from = before.get(bar.dataset.id);
        const to = bar.getBoundingClientRect().width;
        if (!from || !to) continue;
        bar.animate([{ transform: `scaleX(${from / to})` }, { transform: "scaleX(1)" }], {
            duration: 420,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        });
    }
}

function renderLatency(el, rows) {
    const max = niceMax(Math.max(...rows.map((r) => r.p99)) * 1.25);
    const pct = (v) => `${(v / max) * 100}%`;
    el.querySelector(".sb-chart__rows").innerHTML = rows
        .map(
            (r, i) => `<li class="sb-row">
                ${tag(r.fw)}
                <div class="sb-lat" data-anchor="${r.fw.id}" style="--p50:${pct(r.p50)};--p90:${pct(r.p90)};--p99:${pct(r.p99)}">
                    <span class="sb-lat__span" style="--i:${i}"></span>
                    <span class="sb-lat__whisker" style="--i:${i + 1}"></span>
                    <span class="sb-lat__dot" style="--i:${i}"></span>
                    <span class="sb-lat__nums" style="--i:${i + 2}">${ms(r.p50)} / ${ms(r.p90)} / <b>${ms(r.p99)}</b> ms</span>
                </div>
            </li>`,
        )
        .join("");
    el.querySelector(".sb-axis__ticks").innerHTML = ticks(max)
        .map((t) => `<span>${ms(t)}</span>`)
        .join("");
}

function renderTable(el, rows) {
    el.querySelector("tbody").innerHTML = rows
        .map(
            (r) => `<tr><th scope="row">${tag(r.fw)}</th>
                <td>${fmt.format(r.rps)}</td><td>${ms(r.p50)}</td><td>${ms(r.p90)}</td><td>${ms(r.p99)}</td>
                <td>${r.cpu}%</td><td>${fmt.format(r.mem)}</td></tr>`,
        )
        .join("");
}

// Leader lines: from a data anchor to the centre of a callout circle
function drawLeaders() {
    for (const svg of document.querySelectorAll(".sb-leader")) {
        const host = svg.parentElement;
        const callout = host.querySelector(svg.dataset.callout);
        const anchor = host.querySelector(svg.dataset.anchor);
        if (!callout || !anchor || getComputedStyle(svg).display === "none") continue;
        const h = host.getBoundingClientRect();
        const c = callout.getBoundingClientRect();
        const a = anchor.getBoundingClientRect();
        const ax = a.left + a.width * Number(svg.dataset.ax ?? 0.5) - h.left;
        const ay = a.top + a.height * Number(svg.dataset.ay ?? 0.5) + Number(svg.dataset.dy ?? 0) - h.top;
        const cx = c.left + c.width / 2 - h.left;
        const cy = c.top + c.height / 2 - h.top;
        svg.setAttribute("viewBox", `0 0 ${h.width} ${h.height}`);
        svg.innerHTML = `<line x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}"></line><circle cx="${ax}" cy="${ay}" r="4.5"></circle>`;
    }
}

const state = { c: 512, route: "get" };

function rowsFor(route, c) {
    return FRAMEWORKS.map((fw) => ({ fw, ...sample(fw, route, c) }));
}

function render() {
    const rows = rowsFor(state.route, state.c);
    const byRps = [...rows].sort((a, b) => b.rps - a.rps);
    renderBars(
        document.querySelector("#chart-rps"),
        byRps.map((r) => ({ fw: r.fw, value: r.rps })),
        "requests per second",
    );
    renderLatency(document.querySelector("#chart-latency"), [...rows].sort((a, b) => a.p99 - b.p99));
    renderBars(
        document.querySelector("#chart-cpu"),
        rows.map((r) => ({ fw: r.fw, value: r.cpu })),
        "percent CPU",
    );
    renderBars(
        document.querySelector("#chart-mem"),
        rows.map((r) => ({ fw: r.fw, value: r.mem })),
        "MB",
    );
    renderBars(
        document.querySelector("#chart-client"),
        [...rows].sort((a, b) => a.fw.client - b.fw.client).map((r) => ({ fw: r.fw, value: r.fw.client })),
        "ms",
    );
    renderTable(document.querySelector("#table-results"), byRps);
    for (const out of document.querySelectorAll("[data-out-c]")) out.textContent = state.c;
    requestAnimationFrame(drawLeaders);
}

// ---------- Locale ----------

const STRINGS = {
    id: {
        "nav.results": "Hasil",
        "nav.method": "Metode",
        "nav.contribute": "Kontribusi",
        "hero.title": "Semua framework web, beban yang sama, mesin yang sama kecilnya.",
        "hero.lede":
            "Tiap framework jalan di container sendiri dengan batas 2 CPU dan 2 GB RAM, kena beban oha yang sama, dan hasilnya dicetak di sini biar kamu bisa bandingin langsung.",
        "hero.route": "Rute",
        "hero.concurrency": "Konkurensi",
        "chart.rps": "Request per detik",
        "chart.rps.unit": "lebih panjang, lebih banyak request terlayani",
        "callout.caps": "per app",
        "callout.p99": "1 dari 100 terlambat",
        "chart.latency": "Latensi p50 / p90 / p99",
        "band.title": "Ada versi framework yang lebih baru? Jalankan ulang, lalu kirim pull request.",
        "band.cta": "Buka di GitHub",
    },
};

const DEFAULTS = {};

function setLocale(lang) {
    document.documentElement.lang = lang;
    for (const el of document.querySelectorAll("[data-i18n]")) {
        const key = el.dataset.i18n;
        if (!(key in DEFAULTS)) DEFAULTS[key] = el.textContent;
        el.textContent = lang === "en" ? DEFAULTS[key] : (STRINGS[lang]?.[key] ?? DEFAULTS[key]);
    }
    requestAnimationFrame(drawLeaders);
}

// ---------- Motion ----------

function motionOk() {
    return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function printCharts() {
    const charts = document.querySelectorAll("[data-chart]");
    if (!("IntersectionObserver" in window)) {
        for (const c of charts) c.classList.add("is-printed");
        return;
    }
    const io = new IntersectionObserver(
        (entries) => {
            for (const e of entries) {
                if (!e.isIntersecting) continue;
                e.target.classList.add("is-printed");
                io.unobserve(e.target);
            }
        },
        { threshold: 0.25 },
    );
    for (const c of charts) io.observe(c);
}

function replay() {
    const root = document.documentElement;
    root.classList.remove("sb-motion");
    for (const c of document.querySelectorAll("[data-chart]")) c.classList.remove("is-printed");
    void root.offsetWidth;
    root.classList.add("sb-motion");
    printCharts();
}

// ---------- Wire up ----------

// ?still renders everything printed (screenshots, print, tests)
if (!new URLSearchParams(location.search).has("still")) document.documentElement.classList.add("sb-motion");
render();
printCharts();

for (const input of document.querySelectorAll('input[name="c"]')) {
    input.addEventListener("change", () => {
        state.c = Number(input.value);
        render();
    });
}
for (const input of document.querySelectorAll('input[name="route"]')) {
    input.addEventListener("change", () => {
        state.route = input.value;
        render();
    });
}
for (const input of document.querySelectorAll('input[name="lang"]')) {
    input.addEventListener("change", () => setLocale(input.value));
}
document.querySelector("#replay")?.addEventListener("click", replay);
addEventListener("resize", () => requestAnimationFrame(drawLeaders));
document.fonts?.ready.then(drawLeaders);
