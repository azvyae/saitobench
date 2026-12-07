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
        note: "Chromium runs at 4x CPU throttle to stand in for a mid-range phone. After one warm-up run that isn't counted, each action is timed from the click until the next frame is laid out over 3 runs, median kept. The JavaScript the page downloads is counted too.",
        steps: [
            "Create 1,000 rows",
            "Update every 10th row",
            "Filter to active rows",
            "Clear all rows",
        ],
        title: "What it costs in the browser",
    },
    concurrency: {
        lede: "Concurrency is how many connections oha keeps open at once. Every route is measured at 1,024, more than a 2 CPU box should take, so the numbers show how each framework holds up when it is saturated.",
        levels: [
            [
                "1024",
                "Requests queue up, so most of the latency is time spent waiting. What matters at this level is how many requests a second the framework still finishes, and whether it starts failing any.",
            ],
        ],
        title: "One heavy level of load",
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
            "Three synthetic routes are not your app. Use these numbers to shortlist, then test your own workload.",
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
            process: {
                body: "Receives 1,000 users as one JSON array, about 100 KB, validates every item, then counts the primes below 1000 + age × 50 for each user. The answer is two numbers, so the work is parsing, validating and computing, not writing JSON.",
                stresses: "Deserialization, validation and CPU",
            },
            serialize: {
                body: "Answers with all 1,000 users as one JSON array, about 100 KB.",
                stresses: "Serialization",
            },
            ssr: {
                body: "Renders a full HTML page with a table of 100 users through the framework's own templates or components, on every request. ISR variants may answer from their page cache and render again in the background.",
                stresses: "Server-side HTML rendering",
            },
        },
        lede: "Each route isolates one kind of work a web framework does all day. The app gets the same request bodies and must give the exact answers the runner expects before any load starts.",
        title: "Three routes, three kinds of work",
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
            "Warm up for 5 seconds, then load for 15 seconds at 1,024 connections.",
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
        note: "Chromium jalan dengan CPU diperlambat 4x, mewakili HP kelas menengah. Setelah satu kali jalan untuk pemanasan yang tidak dihitung, tiap aksi diukur dari klik sampai frame berikutnya selesai di-layout selama 3 kali jalan, mediannya yang dipakai. JavaScript yang diunduh halaman juga dihitung.",
        steps: [
            "Bikin 1.000 baris",
            "Update tiap baris ke-10",
            "Filter baris aktif",
            "Hapus semua baris",
        ],
        title: "Bebannya di browser",
    },
    concurrency: {
        lede: "Konkurensi adalah jumlah koneksi yang dibuka oha sekaligus. Tiap rute diukur di 1.024 koneksi, lebih dari yang sanggup ditanggung mesin 2 CPU, jadi angkanya menunjukkan cara tiap framework bertahan saat kewalahan.",
        levels: [
            [
                "1024",
                "Request mengantre, jadi sebagian besar latensinya adalah waktu tunggu. Yang penting di level ini adalah berapa request per detik yang masih selesai, dan apakah mulai ada yang gagal.",
            ],
        ],
        title: "Satu level beban yang berat",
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
            "Tiga rute sintetis bukan app kamu. Pakai angka ini untuk menyaring pilihan, lalu uji dengan beban kerjamu sendiri.",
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
            process: {
                body: "Menerima 1.000 user dalam satu array JSON, sekitar 100 KB, memvalidasi tiap item, lalu menghitung bilangan prima di bawah 1000 + umur × 50 untuk tiap user. Jawabannya cuma dua angka, jadi yang diukur adalah membaca, memvalidasi, dan menghitung, bukan menulis JSON.",
                stresses: "Deserialisasi, validasi, dan CPU",
            },
            serialize: {
                body: "Menjawab dengan 1.000 user dalam satu array JSON, sekitar 100 KB.",
                stresses: "Serialisasi",
            },
            ssr: {
                body: "Merender satu halaman HTML utuh berisi tabel 100 user lewat template atau komponen framework itu sendiri, di tiap request. Varian ISR boleh menjawab dari cache halamannya lalu merender ulang di belakang.",
                stresses: "Render HTML di server",
            },
        },
        lede: "Tiap rute memisahkan satu jenis kerja yang dilakukan framework web setiap hari. App menerima body request yang sama dan wajib memberi jawaban persis seperti yang diharapkan runner sebelum beban dimulai.",
        title: "Tiga rute, tiga jenis kerja",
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
            "Panaskan 5 detik, lalu bebani 15 detik dengan 1.024 koneksi.",
            "Tulis angkanya ke file markdown di repo. Situs ini dibangun dari file-file itu.",
        ],
        title: "Mesin ujinya",
    },
};

export const HOME: Record<Lang, HomeCopy> = { en, id };
