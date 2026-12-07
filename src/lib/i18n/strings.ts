// UI copy in English and Bahasa Indonesia ("kamu"). Framework names, routes and units stay as they are.

export type Lang = "en" | "id";

const en = {
    "band.cta": "Open on GitHub",
    "band.title":
        "Got a newer framework version? Rerun it and send a pull request.",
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
    "empty.body":
        "No framework has been run yet. Add an app to frameworks/, run the suite, and its result appears here after the next build.",
    "empty.title": "Nothing printed yet",
    "foot.note":
        "open source · every number comes from a markdown file in the repo",
    "hero.concurrency": "Concurrency",
    "hero.lede":
        "Every framework runs in its own container capped at 2 CPUs and 2 GB of RAM, takes the same oha load, and gets its numbers printed here so you can compare them side by side.",
    "hero.route": "Route",
    "hero.title":
        "Seven web frameworks under the same load, on the same small box.",
    "method.client":
        "Client test: Chromium at 4x CPU throttle opens each app's /client page and times creating 1,000 rows, updating every 10th, filtering and clearing. The median of 7 runs is kept.",
    "method.data":
        "No database. Every app keeps 1,000 seed users in memory, so the framework is what gets measured.",
    "method.limits":
        "Each app runs alone in a Docker container capped at 2 CPUs and 2 GB of RAM. oha runs in its own container with 4 threads, 4 CPUs and 4 GB.",
    "method.load":
        "Each route gets a 10 second warm-up, then 30 seconds at concurrency 64, 512 and 1024. A fresh container is started for every route.",
    "method.metrics":
        "RPS counts only 2xx answers. CPU is the mean of docker stats over the run, memory the peak. Latency percentiles come from oha.",
    "method.title": "How it is measured",
    "nav.contribute": "Contribute",
    "nav.method": "Method",
    "nav.results": "Results",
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
    "band.cta": "Buka di GitHub",
    "band.title":
        "Ada versi framework yang lebih baru? Jalankan ulang, lalu kirim pull request.",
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
    "empty.body":
        "Belum ada framework yang dijalankan. Tambahkan app di frameworks/, jalankan suite-nya, dan hasilnya muncul di sini setelah build berikutnya.",
    "empty.title": "Belum ada yang dicetak",
    "foot.note": "open source · tiap angka berasal dari file markdown di repo",
    "hero.concurrency": "Konkurensi",
    "hero.lede":
        "Tiap framework jalan di container sendiri dengan batas 2 CPU dan 2 GB RAM, kena beban oha yang sama, dan hasilnya dicetak di sini biar kamu bisa bandingin langsung.",
    "hero.route": "Rute",
    "hero.title":
        "Tujuh framework web, beban yang sama, mesin yang sama kecilnya.",
    "method.client":
        "Tes client: Chromium dengan CPU diperlambat 4x membuka halaman /client tiap app, lalu mengukur waktu bikin 1.000 baris, update tiap baris ke-10, filter, dan hapus semua. Yang dipakai median dari 7 kali jalan.",
    "method.data":
        "Tanpa database. Tiap app menyimpan 1.000 user awal di memori, jadi yang diukur memang framework-nya.",
    "method.limits":
        "Tiap app jalan sendirian di container Docker dengan batas 2 CPU dan 2 GB RAM. oha jalan di container sendiri dengan 4 thread, 4 CPU, dan 4 GB.",
    "method.load":
        "Tiap rute dipanaskan 10 detik, lalu dibebani 30 detik di konkurensi 64, 512, dan 1024. Container baru dinyalakan untuk tiap rute.",
    "method.metrics":
        "RPS cuma menghitung jawaban 2xx. CPU adalah rata-rata docker stats selama tes, memori diambil puncaknya. Persentil latensi dari oha.",
    "method.title": "Cara mengukurnya",
    "nav.contribute": "Kontribusi",
    "nav.method": "Metode",
    "nav.results": "Hasil",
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

export const LOCALE_PATH: Record<Lang, string> = { en: "/", id: "/id/" };
