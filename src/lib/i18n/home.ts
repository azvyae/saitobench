// Copy for the home page, which explains how saitobench measures. EN and ID ("kamu").
// Every figure here comes from the contract (src/lib/bench/contract.ts); no result numbers on this page.

import type { Lang } from "#lib/site.js";

export interface HomeCopy {
    hero: { title: string; lede: string; compare: string; method: string };
    setup: {
        title: string;
        lede: string;
        app: string;
        oha: string;
        appNote: string;
        ohaNote: string;
        steps: string[];
    };
    routes: {
        title: string;
        lede: string;
        items: Record<string, { stresses: string; body: string }>;
    };
    metrics: {
        title: string;
        lede: string;
        rps: [string, string];
        latency: [string, string];
        dots: string;
        cpu: [string, string];
        mem: [string, string];
        errors: [string, string];
    };
    concurrency: { title: string; lede: string; levels: [string, string][] };
    client: { title: string; lede: string; steps: string[]; note: string };
    limits: { title: string; items: string[] };
    band: { title: string; cta: string };
}

const en: HomeCopy = {
    band: {
        cta: "Compare frameworks",
        title: "That's the whole method. Now pick the frameworks you're deciding between.",
    },
    client: {
        lede: "Servers aren't the only cost. Each app also ships a /client page, built the way that framework is normally used, and Chromium times four actions on it.",
        note: "Chromium runs at 4x CPU throttle to stand in for a mid-range phone. Each action is timed from the click until the next frame is laid out, 7 runs, median kept. The JavaScript the page downloads is counted too.",
        steps: [
            "Create 1,000 rows",
            "Update every 10th row",
            "Filter to active rows",
            "Clear all rows",
        ],
        title: "What it costs in the browser",
    },
    concurrency: {
        lede: "Concurrency is how many connections oha keeps open at once. Every route is measured at three levels, because a framework that is fast when quiet can fall apart when busy.",
        levels: [
            [
                "64",
                "Light load. Most of the time per request goes into the framework's own work.",
            ],
            [
                "512",
                "A traffic spike. Requests start to queue, so latency shows how well the framework schedules work across 2 CPUs.",
            ],
            [
                "1024",
                "More than a 2 CPU box should take. This level shows which frameworks slow down evenly and which start dropping requests.",
            ],
        ],
        title: "Three levels of load",
    },
    hero: {
        compare: "Compare frameworks",
        lede: "saitobench runs each web framework alone in a container capped at 2 CPUs and 2 GB of RAM, sends it the same load with oha, and prints what happens. This page explains how, so you know what every number on the compare page means.",
        method: "How it is measured",
        title: "Every web framework, the same load, the same small box.",
    },
    limits: {
        items: [
            "There is no database. Real apps usually wait on one, which hides much of the gap between frameworks.",
            "Every run happens on one machine. Absolute numbers change with the hardware, so read them against each other, not against your own server.",
            "Each app is written the way its framework's docs suggest, not tuned to the limit. A pull request can always make one faster, as long as it stays idiomatic.",
            "Five synthetic routes are not your app. Use these numbers to shortlist, then test your own workload.",
        ],
        title: "What it can't tell you",
    },
    metrics: {
        cpu: [
            "CPU %",
            "Mean of docker stats over the run, in percent of one core. 200 means both capped cores were busy the whole time.",
        ],
        dots: "Sort 100 requests from fastest to slowest. p50 is the 50th, p90 the 90th, p99 the 99th.",
        errors: [
            "Errors",
            "Timeouts, refused connections and any answer that isn't 2xx. They are counted, never mixed into RPS.",
        ],
        latency: [
            "Latency p50 / p90 / p99",
            "How long one request takes. p50 is the typical request, p99 is the slow one that 1 in 100 users gets.",
        ],
        lede: "Five numbers for every route at every level. Each one answers a different question.",
        mem: [
            "Memory",
            "The peak resident memory of the container during the run, in MB, out of the 2048 it is allowed.",
        ],
        rps: [
            "Requests per second",
            "Answers with a 2xx status, divided by the run time. Failed requests don't count.",
        ],
        title: "Reading the numbers",
    },
    routes: {
        items: {
            compute: {
                body: "Counts the primes below 100,000 by trial division on every request. No cache, no shortcut.",
                stresses: "CPU-bound work",
            },
            "create-user": {
                body: "Parses one JSON user, validates it, stores it in memory and answers 201 with its new id.",
                stresses: "Body parsing and validation",
            },
            deserialize: {
                body: "Receives 100 users as one JSON array, parses and validates every item, answers with the count and the sum of ages.",
                stresses: "Deserialization",
            },
            "get-user": {
                body: "Looks up one of 1,000 users held in memory by a random id and answers with it as JSON.",
                stresses: "Routing and a small JSON answer",
            },
            serialize: {
                body: "Answers with the first 100 users as one JSON array.",
                stresses: "Serialization",
            },
        },
        lede: "Each route isolates one kind of work a web framework does all day. The app gets the same request bodies and must give the exact answers the runner expects before any load starts.",
        title: "Five routes, five kinds of work",
    },
    setup: {
        app: "App",
        appNote: "2 CPU · 2 GB · port 8080 · data in memory",
        lede: "Two containers on one Docker network. The app can't borrow CPU or memory from anything else, and the load generator gets twice the resources so it is never the bottleneck.",
        oha: "oha",
        ohaNote: "4 threads · 4 CPU · 4 GB",
        steps: [
            "Build the framework's image from its own Dockerfile.",
            "Start it and check every route returns exactly the expected answer.",
            "Start a fresh container for each route, so memory from one test never leaks into the next.",
            "Warm up for 10 seconds, then load for 30 seconds at each concurrency level.",
            "Write the numbers into a markdown file in the repo. This site is built from those files.",
        ],
        title: "The test box",
    },
};

const id: HomeCopy = {
    band: {
        cta: "Bandingkan framework",
        title: "Itu seluruh metodenya. Sekarang pilih framework yang lagi kamu timbang.",
    },
    client: {
        lede: "Biaya bukan cuma di server. Tiap app juga punya halaman /client, dibangun dengan cara framework itu biasa dipakai, lalu Chromium mengukur empat aksi di sana.",
        note: "Chromium jalan dengan CPU diperlambat 4x, mewakili HP kelas menengah. Tiap aksi diukur dari klik sampai frame berikutnya selesai di-layout, 7 kali jalan, mediannya yang dipakai. JavaScript yang diunduh halaman juga dihitung.",
        steps: [
            "Bikin 1.000 baris",
            "Update tiap baris ke-10",
            "Filter baris aktif",
            "Hapus semua baris",
        ],
        title: "Bebannya di browser",
    },
    concurrency: {
        lede: "Konkurensi adalah jumlah koneksi yang dibuka oha sekaligus. Tiap rute diukur di tiga level, karena framework yang cepat saat sepi bisa ambruk saat ramai.",
        levels: [
            [
                "64",
                "Beban ringan. Sebagian besar waktu per request habis untuk kerja framework itu sendiri.",
            ],
            [
                "512",
                "Lonjakan trafik. Request mulai antre, jadi latensi menunjukkan seberapa baik framework membagi kerja di 2 CPU.",
            ],
            [
                "1024",
                "Lebih dari yang sanggup ditanggung mesin 2 CPU. Di level ini kelihatan framework mana yang melambat merata dan mana yang mulai menjatuhkan request.",
            ],
        ],
        title: "Tiga level beban",
    },
    hero: {
        compare: "Bandingkan framework",
        lede: "saitobench menjalankan tiap framework web sendirian di container dengan batas 2 CPU dan 2 GB RAM, memberinya beban yang sama lewat oha, lalu mencetak hasilnya. Halaman ini menjelaskan caranya, jadi kamu tahu arti tiap angka di halaman perbandingan.",
        method: "Cara mengukurnya",
        title: "Semua framework web, beban yang sama, mesin yang sama kecilnya.",
    },
    limits: {
        items: [
            "Tidak ada database. App sungguhan biasanya menunggu database, dan itu menutupi banyak selisih antar framework.",
            "Semua tes jalan di satu mesin. Angka mutlaknya berubah mengikuti hardware, jadi bandingkan antar framework, bukan dengan server kamu sendiri.",
            "Tiap app ditulis seperti yang disarankan dokumentasi framework-nya, bukan dioprek sampai mentok. Pull request selalu boleh bikin lebih cepat, asal tetap idiomatis.",
            "Lima rute sintetis bukan app kamu. Pakai angka ini untuk menyaring pilihan, lalu uji dengan beban kerjamu sendiri.",
        ],
        title: "Yang tidak bisa dijawab",
    },
    metrics: {
        cpu: [
            "CPU %",
            "Rata-rata docker stats selama tes, dalam persen satu core. 200 artinya kedua core yang dibatasi sibuk sepanjang tes.",
        ],
        dots: "Urutkan 100 request dari yang tercepat sampai terlambat. p50 adalah yang ke-50, p90 yang ke-90, p99 yang ke-99.",
        errors: [
            "Error",
            "Timeout, koneksi ditolak, dan jawaban apa pun yang bukan 2xx. Semuanya dihitung, tidak pernah dicampur ke RPS.",
        ],
        latency: [
            "Latensi p50 / p90 / p99",
            "Berapa lama satu request selesai. p50 adalah request biasa, p99 adalah yang lambat, yang kena ke 1 dari 100 pengguna.",
        ],
        lede: "Lima angka untuk tiap rute di tiap level. Masing-masing menjawab pertanyaan yang berbeda.",
        mem: [
            "Memori",
            "Puncak memori container selama tes, dalam MB, dari 2048 yang diizinkan.",
        ],
        rps: [
            "Request per detik",
            "Jawaban berstatus 2xx dibagi lama tes. Request yang gagal tidak dihitung.",
        ],
        title: "Cara membaca angkanya",
    },
    routes: {
        items: {
            compute: {
                body: "Menghitung bilangan prima di bawah 100.000 dengan pembagian coba-coba di tiap request. Tanpa cache, tanpa jalan pintas.",
                stresses: "Kerja berat di CPU",
            },
            "create-user": {
                body: "Membaca satu user dalam JSON, memvalidasinya, menyimpannya di memori, lalu menjawab 201 dengan id barunya.",
                stresses: "Parsing body dan validasi",
            },
            deserialize: {
                body: "Menerima 100 user dalam satu array JSON, membaca dan memvalidasi tiap item, lalu menjawab jumlahnya dan total umurnya.",
                stresses: "Deserialisasi",
            },
            "get-user": {
                body: "Mencari satu dari 1.000 user di memori dengan id acak, lalu menjawabnya sebagai JSON.",
                stresses: "Routing dan jawaban JSON kecil",
            },
            serialize: {
                body: "Menjawab dengan 100 user pertama dalam satu array JSON.",
                stresses: "Serialisasi",
            },
        },
        lede: "Tiap rute memisahkan satu jenis kerja yang dilakukan framework web setiap hari. App menerima body request yang sama dan wajib memberi jawaban persis seperti yang diharapkan runner sebelum beban dimulai.",
        title: "Lima rute, lima jenis kerja",
    },
    setup: {
        app: "App",
        appNote: "2 CPU · 2 GB · port 8080 · data di memori",
        lede: "Dua container di satu jaringan Docker. App tidak bisa meminjam CPU atau memori dari mana pun, dan generator bebannya dapat sumber daya dua kali lipat supaya tidak pernah jadi penghambat.",
        oha: "oha",
        ohaNote: "4 thread · 4 CPU · 4 GB",
        steps: [
            "Build image framework dari Dockerfile miliknya sendiri.",
            "Nyalakan, lalu cek tiap rute memberi jawaban persis seperti yang diharapkan.",
            "Nyalakan container baru untuk tiap rute, supaya memori dari satu tes tidak terbawa ke tes berikutnya.",
            "Panaskan 10 detik, lalu bebani 30 detik di tiap level konkurensi.",
            "Tulis angkanya ke file markdown di repo. Situs ini dibangun dari file-file itu.",
        ],
        title: "Mesin ujinya",
    },
};

export const HOME: Record<Lang, HomeCopy> = { en, id };
