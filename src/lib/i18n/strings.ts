// UI copy shared by the navbar, footer and compare page, in English and Bahasa Indonesia ("kamu").
// The home page's longer copy lives in home.ts. Framework names, routes and units stay as they are.

import type { Lang } from "#lib/site.js";

export type { Lang } from "#lib/site.js";

const en = {
    "callout.caps": "per app",
    "callout.p99": "slowest 1 in 100",
    "chart.client": "Client cost in the browser",
    "chart.client.unit":
        "ms on the main thread at 4x CPU throttle, shorter is lighter",
    "chart.cpu": "CPU",
    "chart.cpu.unit": "% of one core, cap 200",
    "chart.latency": "Latency p50 / p90 / p99",
    "chart.latency.unit": "dot p50 · hatched to p90 · red to p99, in ms",
    "chart.mem": "Memory",
    "chart.mem.unit": "MB at peak, cap 2048",
    "chart.rps": "Requests per second",
    "chart.rps.unit": "longer bar, more requests served",
    "client.clear": "Clear all rows",
    "client.create": "Create 1,000 rows",
    "client.filter": "Filter to active rows",
    "client.update": "Update every 10th row",
    "compare.all": "Pick all",
    "compare.emptyBody":
        "Pick at least one framework above to see its numbers.",
    "compare.emptyTitle": "Nothing picked",
    "compare.lede":
        "Pick the frameworks you're deciding between, then switch the route and the concurrency. Every chart and table below follows your choice, and the address keeps it so you can share the comparison.",
    "compare.method": "Every number here was made the same way.",
    "compare.methodLink": "Read how it is measured.",
    "compare.none": "Clear",
    "compare.notyet": "no result yet",
    "compare.pick": "Frameworks",
    "compare.title": "Compare frameworks",
    "empty.body":
        "No framework has been run yet. Add an app to frameworks/, run the suite, and its result appears here after the next build.",
    "empty.code": "one framework, then rebuild the site",
    "empty.title": "Nothing printed yet",
    "foot.by": "A project by",
    "foot.note": "every number comes from a markdown file in the repo",
    "foot.studio": "Need a web app built? azvya.dev Studio",
    "foot.tagline":
        "An open source benchmark of web frameworks: same 2 CPU / 2 GB box, same oha load, same five routes, every result in plain markdown.",
    "hero.concurrency": "Concurrency",
    "hero.route": "Route",
    "nav.compare": "Compare",
    "nav.menu": "Menu",
    "results.lede":
        "Every chart follows the route and concurrency picked at the top. The table under them holds the same numbers.",
    "results.title": "All the numbers",
    "table.caption": "at c=",
    "table.errors": "Errors",
    "table.framework": "Framework",
    "table.version": "Version",
};

export type StringKey = keyof typeof en;

const id: Record<StringKey, string> = {
    "callout.caps": "per app",
    "callout.p99": "1 dari 100 terlambat",
    "chart.client": "Beban di browser",
    "chart.client.unit":
        "ms di main thread dengan CPU diperlambat 4x, makin pendek makin ringan",
    "chart.cpu": "CPU",
    "chart.cpu.unit": "% dari satu core, batas 200",
    "chart.latency": "Latensi p50 / p90 / p99",
    "chart.latency.unit":
        "titik p50 · arsir sampai p90 · merah sampai p99, dalam ms",
    "chart.mem": "Memori",
    "chart.mem.unit": "MB saat puncak, batas 2048",
    "chart.rps": "Request per detik",
    "chart.rps.unit": "lebih panjang, lebih banyak request terlayani",
    "client.clear": "Hapus semua baris",
    "client.create": "Bikin 1.000 baris",
    "client.filter": "Filter baris aktif",
    "client.update": "Update tiap baris ke-10",
    "compare.all": "Pilih semua",
    "compare.emptyBody":
        "Pilih minimal satu framework di atas untuk melihat angkanya.",
    "compare.emptyTitle": "Belum ada yang dipilih",
    "compare.lede":
        "Pilih framework yang lagi kamu timbang, lalu ganti rute dan konkurensinya. Semua grafik dan tabel di bawah ikut pilihanmu, dan alamat halamannya menyimpan pilihan itu jadi perbandingannya bisa kamu bagikan.",
    "compare.method": "Semua angka di sini dibuat dengan cara yang sama.",
    "compare.methodLink": "Baca cara mengukurnya.",
    "compare.none": "Kosongkan",
    "compare.notyet": "belum ada hasil",
    "compare.pick": "Framework",
    "compare.title": "Bandingkan framework",
    "empty.body":
        "Belum ada framework yang dijalankan. Tambahkan app di frameworks/, jalankan suite-nya, dan hasilnya muncul di sini setelah build berikutnya.",
    "empty.code": "satu framework, lalu build ulang situsnya",
    "empty.title": "Belum ada yang dicetak",
    "foot.by": "Proyek dari",
    "foot.note": "tiap angka berasal dari file markdown di repo",
    "foot.studio": "Butuh web dibikinin? Studio azvya.dev",
    "foot.tagline":
        "Benchmark framework web yang open source: mesin 2 CPU / 2 GB yang sama, beban oha yang sama, lima rute yang sama, tiap hasil dalam markdown biasa.",
    "hero.concurrency": "Konkurensi",
    "hero.route": "Rute",
    "nav.compare": "Bandingkan",
    "nav.menu": "Menu",
    "results.lede":
        "Semua grafik ikut rute dan konkurensi yang kamu pilih di atas. Tabel di bawahnya berisi angka yang sama.",
    "results.title": "Semua angkanya",
    "table.caption": "di c=",
    "table.errors": "Error",
    "table.framework": "Framework",
    "table.version": "Versi",
};

const STRINGS: Record<Lang, Record<StringKey, string>> = { en, id };

export function t(lang: Lang, key: StringKey): string {
    return STRINGS[lang][key];
}
