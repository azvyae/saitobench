// Copy for the guides: the hub at /guides/ and ten landing pages, one per search a reader types before picking a
// stack. EN and ID ("kamu"), each written for its own reader. The numbers and verdicts on these pages come from
// src/lib/results/guides.ts; nothing here states a result, so a rerun can't make this copy wrong. Figures used
// below (2 CPU, 2 GB, 1,024 connections, 1,000 users, 100 rows, 4x throttle) are the contract's.
// Each guide has one section per panel in its topic (same order) and one anchor text per related guide.

import type { Lang } from "#lib/site";

/** The day this copy last changed: a guide's sitemap lastmod is this or its latest run, whichever is later. */
export const GUIDES_UPDATED = "2026-12-08";

export interface GuideCopy {
    /** The <title> and meta description. */
    meta: { title: string; description: string };
    /** The card on the hub and the social preview image. */
    card: { title: string; line: string };
    hero: { title: string; lede: string; cta: string };
    sections: { title: string; body: string[] }[];
    /** The prompt lines of the prompt guide, with {name}, {version} and {runtime} filled from the results. */
    prompt?: string[];
    steps: [string, string, string];
    faq: { q: string; a: string }[];
    /** Anchor text for each related guide, in the topic's order. */
    related: string[];
    closing: { title: string; cta: string };
}

export interface GuidesHubCopy {
    meta: { title: string; description: string };
    card: { title: string; line: string };
    hero: { title: string; lede: string };
    intro: string[];
    closing: { title: string; cta: string };
}

export const GUIDES_HUB: Record<Lang, GuidesHubCopy> = {
    en: {
        card: {
            line: "Ten questions, answered from the same results",
            title: "Guides for picking a stack",
        },
        closing: {
            cta: "See every benchmark",
            title: "Rather read the raw numbers? Every chart in these guides comes from the benchmarks page.",
        },
        hero: {
            lede: "Each guide starts from a question people type before they commit to a stack, then answers it with the charts that matter for that question. The numbers come from the same result files as the rest of Saitobench, so every guide changes when a framework is rerun.",
            title: "Guides for picking a web stack",
        },
        intro: [
            "Pick the guide closest to what you are building. The vibe coding and prompt guides are for people letting a coding assistant write the app. The SaaS, web app and small server guides are about what a product needs from its framework. The runtime and language guides compare Bun with Node and Laravel with the JavaScript stacks.",
        ],
        meta: {
            description:
                "Ten guides for choosing a web framework, from vibe coding to SaaS to Bun vs Node, each answered with real benchmark charts measured on 2 CPU and 2 GB.",
            title: "Guides for picking a web stack · Saitobench",
        },
    },
    id: {
        card: {
            line: "Sepuluh pertanyaan, dijawab dari hasil yang sama",
            title: "Panduan memilih tech stack",
        },
        closing: {
            cta: "Lihat semua benchmark",
            title: "Mau lihat angka mentahnya? Semua grafik di panduan ini berasal dari halaman benchmark.",
        },
        hero: {
            lede: "Tiap panduan berangkat dari pertanyaan yang biasa diketik orang sebelum menentukan tech stack, lalu menjawabnya dengan grafik yang relevan untuk pertanyaan itu. Angkanya dari file hasil yang sama dengan bagian lain Saitobench, jadi isi panduan ikut berubah setiap ada framework yang diukur ulang.",
            title: "Panduan memilih tech stack web",
        },
        intro: [
            "Pilih panduan yang paling dekat dengan yang sedang kamu bangun. Panduan vibe coding dan prompt ditulis untuk kamu yang membiarkan asisten coding menulis app. Panduan SaaS, website, dan server kecil membahas apa yang dibutuhkan produk dari framework-nya. Panduan runtime dan bahasa membandingkan Bun dengan Node, serta Laravel dengan stack JavaScript.",
        ],
        meta: {
            description:
                "Sepuluh panduan memilih framework web, dari vibe coding, SaaS, sampai Bun vs Node, masing-masing dijawab dengan grafik benchmark asli di 2 CPU dan 2 GB.",
            title: "Panduan memilih tech stack web · Saitobench",
        },
    },
};

export const GUIDE_COPY: Record<string, Record<Lang, GuideCopy>> = {
    "bun-vs-node": {
        en: {
            card: {
                line: "Same SvelteKit app, two runtimes",
                title: "Bun vs Node performance",
            },
            closing: {
                cta: "Open SvelteKit on Node vs Bun",
                title: "The full route-by-route comparison of the two SvelteKit builds has its own page.",
            },
            faq: [
                {
                    a: "Not always. The runtime changes how fast the JavaScript engine parses and builds responses, but the framework on top decides how much work each request does. Compare stacks on the same runtime before you credit or blame the runtime.",
                    q: "Is Bun always faster than Node?",
                },
                {
                    a: "SvelteKit ships an official adapter for each. Moving between them mostly means changing the adapter and the start command, as long as the app avoids runtime-specific APIs. Check any native packages you depend on before switching.",
                    q: "Can I move an existing SvelteKit app from Node to Bun?",
                },
                {
                    a: "A single Node process uses one core for JavaScript. The CPU column shows how much of the two-core cap each build used, which explains part of any gap in requests per second.",
                    q: "Why does one build use only one core?",
                },
                {
                    a: "It is a third SvelteKit build that runs on Bun, spreads across both CPUs and may answer the SSR page from its page cache, as the contract allows for ISR variants. Treat its SSR number as what caching buys, not as raw rendering speed.",
                    q: "What is the Bun ISR entry?",
                },
            ],
            hero: {
                cta: "Open the SvelteKit Node vs Bun page",
                lede: "Most runtime comparisons time a hello-world server. This one runs real framework apps with the same code under the same load: SvelteKit built once for Node and once for Bun, plus every other JavaScript stack in the suite, each capped at 2 CPUs and 2 GB.",
                title: "Bun vs Node performance, with the framework left in",
            },
            meta: {
                description:
                    "Bun vs Node measured with real apps: the same SvelteKit code on each runtime, plus Next.js, TanStack Start and Vite + Svelte, at 1,024 connections.",
                title: "Bun vs Node performance for real web apps · Saitobench",
            },
            related: [
                "the fastest stacks across all routes",
                "how much one small box can carry",
                "picking a framework for a full web app",
            ],
            sections: [
                {
                    body: [
                        "This chart keeps only the stacks whose result says they run on Node or Bun. Every one of them answers the same request, a list of 1,000 users as JSON, so the differences come from the runtime and the framework together.",
                        "Look at the two SvelteKit bars first. They are the cleanest runtime comparison here, because the application code is identical and only the adapter changes.",
                    ],
                    title: "JSON throughput on Node and on Bun",
                },
                {
                    body: [
                        "Memory decides how many app instances fit on one machine and which hosting tier you need. The bars show the highest memory each app reached over the three routes, out of a 2 GB cap.",
                        "A runtime that holds the same work in less memory leaves room for a database or a second service on the same small server.",
                    ],
                    title: "How much memory each runtime holds",
                },
                {
                    body: [
                        "Requests per second alone can flatter a build that simply used more of the CPU. Dividing by the cores actually in use shows how much each runtime gets done per core on the JSON route.",
                        "If a build sits near one core, a second process or a cluster mode may raise its ceiling. That is a deployment choice worth knowing about before you compare totals.",
                    ],
                    title: "Work done per busy core",
                },
                {
                    body: [
                        "These head-to-head pages carry the full numbers for the runtime pairs, with a written verdict for each route. Start with SvelteKit on Node against Bun, then see what the ISR build adds when pages can come from a cache.",
                    ],
                    title: "The runtime pairs side by side",
                },
            ],
            steps: [
                "Each app gets its own Docker container, capped at 2 CPUs and 2 GB, and its result file records the exact runtime version.",
                "oha keeps 1,024 connections open for 15 seconds per route, after a 5 second warm-up, on a fresh container each time.",
                "This page filters the results to the stacks that report Node or Bun and writes the verdict from those numbers.",
            ],
        },
        id: {
            card: {
                line: "App SvelteKit yang sama, dua runtime",
                title: "Bun vs Node",
            },
            closing: {
                cta: "Buka SvelteKit Node vs Bun",
                title: "Perbandingan lengkap per rute dua build SvelteKit itu ada di halamannya sendiri.",
            },
            faq: [
                {
                    a: "Belum tentu. Runtime menentukan seberapa cepat mesin JavaScript mengurai dan menyusun respons, tapi framework di atasnya yang menentukan seberapa banyak kerja tiap request. Bandingkan stack di runtime yang sama dulu sebelum menyimpulkan soal runtime.",
                    q: "Apakah Bun selalu lebih cepat dari Node?",
                },
                {
                    a: "SvelteKit punya adapter resmi untuk keduanya. Pindah biasanya cukup dengan ganti adapter dan perintah start, selama app tidak memakai API khusus salah satu runtime. Cek dulu package native yang kamu pakai.",
                    q: "Bisa pindah app SvelteKit dari Node ke Bun?",
                },
                {
                    a: "Satu proses Node menjalankan JavaScript di satu core. Kolom CPU menunjukkan seberapa banyak batas dua core yang terpakai tiap build, dan itu menjelaskan sebagian selisih request per detik.",
                    q: "Kenapa ada build yang cuma memakai satu core?",
                },
                {
                    a: "Itu build SvelteKit ketiga yang jalan di Bun, memakai kedua CPU, dan boleh menjawab halaman SSR dari cache halamannya, seperti yang diizinkan kontrak untuk varian ISR. Anggap angka SSR-nya sebagai hasil caching, bukan kecepatan render murni.",
                    q: "Apa itu Bun ISR di daftar?",
                },
            ],
            hero: {
                cta: "Buka halaman SvelteKit Node vs Bun",
                lede: "Banyak perbandingan runtime cuma mengukur server hello world. Di sini yang diuji app framework sungguhan dengan kode yang sama dan beban yang sama: SvelteKit di-build sekali untuk Node dan sekali untuk Bun, ditambah semua stack JavaScript lain di suite, masing-masing dibatasi 2 CPU dan 2 GB.",
                title: "Bun vs Node, diukur pakai app sungguhan",
            },
            meta: {
                description:
                    "Bun vs Node diukur dengan app nyata: kode SvelteKit yang sama di tiap runtime, plus Next.js, TanStack Start, dan Vite + Svelte, di 1.024 koneksi.",
                title: "Performa Bun vs Node untuk app web · Saitobench",
            },
            related: [
                "framework web tercepat di semua rute",
                "kuatnya satu server kecil",
                "framework untuk bikin website lengkap",
            ],
            sections: [
                {
                    body: [
                        "Grafik ini hanya berisi stack yang hasilnya tercatat jalan di Node atau Bun. Semuanya menjawab request yang sama, daftar 1.000 user dalam JSON, jadi selisihnya datang dari runtime dan framework sekaligus.",
                        "Lihat dua batang SvelteKit lebih dulu. Itu perbandingan runtime yang paling bersih di sini, karena kode app-nya identik dan yang berubah hanya adapter.",
                    ],
                    title: "Throughput JSON di Node dan Bun",
                },
                {
                    body: [
                        "Memori menentukan berapa instance app yang muat di satu mesin dan paket hosting mana yang kamu butuhkan. Batangnya menunjukkan memori tertinggi tiap app selama tiga rute, dari batas 2 GB.",
                        "Runtime yang menahan kerja yang sama dengan memori lebih kecil menyisakan ruang untuk database atau layanan kedua di server kecil yang sama.",
                    ],
                    title: "Memori yang dipakai tiap runtime",
                },
                {
                    body: [
                        "Request per detik saja bisa menguntungkan build yang sekadar memakai CPU lebih banyak. Kalau dibagi dengan core yang benar-benar terpakai, kelihatan seberapa banyak kerja tiap runtime per core di rute JSON.",
                        "Kalau sebuah build hanya memakai sekitar satu core, proses kedua atau mode cluster bisa menaikkan batasnya. Itu pilihan deploy yang perlu kamu tahu sebelum membandingkan total.",
                    ],
                    title: "Kerja per core yang sibuk",
                },
                {
                    body: [
                        "Halaman head-to-head ini memuat angka lengkap pasangan runtime, dengan kesimpulan tertulis untuk tiap rute. Mulai dari SvelteKit di Node melawan Bun, lalu lihat tambahan dari build ISR saat halaman boleh diambil dari cache.",
                    ],
                    title: "Pasangan runtime berdampingan",
                },
            ],
            steps: [
                "Tiap app dapat container Docker sendiri, dibatasi 2 CPU dan 2 GB, dan file hasilnya mencatat versi runtime yang persis.",
                "oha menahan 1.024 koneksi selama 15 detik per rute, setelah pemanasan 5 detik, di container baru setiap kali.",
                "Halaman ini menyaring hasil ke stack yang tercatat jalan di Node atau Bun, lalu menulis kesimpulan dari angka itu.",
            ],
        },
    },
    "coding-assistant-stack-prompt": {
        en: {
            card: {
                line: "A first prompt that names the framework",
                title: "What to tell your coding assistant",
            },
            closing: {
                cta: "Check the pick in the benchmarks",
                title: "Paste the prompt, then keep the result files open while the app grows.",
            },
            faq: [
                {
                    a: "Once the assistant has written routes, components and a build setup, changing the framework means rewriting most of them. One sentence at the start costs nothing and decides the cost of every request later.",
                    q: "Why name the framework in the first prompt?",
                },
                {
                    a: "Usually it picks whatever it has seen most often, and it rarely mentions what that choice costs to run. Asking it to justify the stack against your traffic and server size makes the trade-off visible.",
                    q: "What does a coding assistant pick when I don't say?",
                },
                {
                    a: "Yes. The prompt names the stack that currently gets the most out of each MB of memory without dropping requests. If you already know another framework well, name that one instead; a stack you can read and fix beats a faster one you can't.",
                    q: "Can I swap the framework in the prompt?",
                },
                {
                    a: "It changes when the results change. The framework name, version and runtime in the prompt are read from the latest result files every time this site is built.",
                    q: "Will the recommended framework change?",
                },
            ],
            hero: {
                cta: "See the pick in the benchmarks",
                lede: "A coding assistant will happily choose your stack for you, and it rarely says what that choice costs to host. This page gives you a first prompt that names a framework, version and runtime from the current results, and shows the numbers behind the pick so you can change it with your eyes open.",
                title: "What to tell your coding assistant about the stack",
            },
            meta: {
                description:
                    "A ready first prompt for your coding assistant that names the framework, version and runtime, picked from real benchmark results on a 2 CPU, 2 GB box.",
                title: "A first prompt that names your tech stack · Saitobench",
            },
            prompt: [
                "Build this app with {name}, version {version}, running on {runtime}.",
                "Keep that framework and runtime for the whole project. Ask me before adding a second server, a different framework or a paid service.",
                "Plan for one server with 2 CPUs and 2 GB of RAM. Tell me how you will run it there before you write the first file.",
                "When you choose a library, prefer the one the framework's own docs use.",
            ],
            related: [
                "the vibe coding stack ranking",
                "frameworks that hold up for a SaaS",
                "how every number is produced",
                "the raw speed ranking",
            ],
            sections: [
                {
                    body: [
                        "Copy this as the first message of a new project, before you describe a single feature. The framework, version and runtime are filled in from the result files, so the prompt names something that was actually measured.",
                        "The rest of the prompt keeps the assistant from drifting. Assistants tend to add services when a task gets hard, and each one is another thing to host and pay for.",
                    ],
                    title: "The prompt",
                },
                {
                    body: [
                        "The pick is the stack with the most JSON requests a second for each MB of memory, counted only among stacks that never dropped a request. That ratio is close to what a hosting bill follows, since memory is usually what decides the size of the server you rent.",
                    ],
                    title: "Why this framework",
                },
                {
                    body: [
                        "If the pick doesn't suit you, this table shows the same JSON route for every stack with latency, CPU, memory and errors. A stack with a few more MB but a language you already know may be the better first prompt for you.",
                    ],
                    title: "The alternatives on the same route",
                },
                {
                    body: [
                        "Many readers already have two names in mind. These head-to-head pages put the most searched pairs side by side, each with a verdict you can paste into the prompt as your reason.",
                    ],
                    title: "Deciding between two names",
                },
            ],
            steps: [
                "Copy the prompt above into a new conversation with your coding assistant, before any feature request.",
                "Let it describe how it will run the app on one 2 CPU, 2 GB server, and correct it before it writes code.",
                "Come back after a rerun of the suite: the prompt updates with the results.",
            ],
        },
        id: {
            card: {
                line: "Prompt pertama yang menyebut framework-nya",
                title: "Prompt tech stack untuk vibe coding",
            },
            closing: {
                cta: "Cek pilihannya di benchmark",
                title: "Tempel prompt-nya, lalu pantau file hasil selama app kamu berkembang.",
            },
            faq: [
                {
                    a: "Begitu asisten sudah menulis rute, komponen, dan setup build, ganti framework berarti menulis ulang sebagian besar isinya. Satu kalimat di awal tidak memakan biaya apa pun dan menentukan biaya tiap request nantinya.",
                    q: "Kenapa framework harus disebut di prompt pertama?",
                },
                {
                    a: "Biasanya ia memilih yang paling sering ia lihat, dan jarang menyebut biaya menjalankannya. Minta ia menjelaskan alasan stack-nya terhadap traffic dan ukuran server kamu, supaya untung ruginya kelihatan.",
                    q: "Asisten coding memilih apa kalau aku tidak menyebut?",
                },
                {
                    a: "Boleh. Prompt ini menyebut stack yang saat ini paling hemat memori per request tanpa membuang request. Kalau kamu sudah menguasai framework lain, sebut yang itu saja; stack yang bisa kamu baca dan perbaiki lebih berguna daripada yang lebih cepat tapi asing.",
                    q: "Framework di prompt boleh diganti?",
                },
                {
                    a: "Berubah kalau hasilnya berubah. Nama framework, versi, dan runtime di prompt dibaca dari file hasil terbaru setiap kali situs ini di-build.",
                    q: "Apakah rekomendasinya bisa berubah?",
                },
            ],
            hero: {
                cta: "Lihat pilihannya di benchmark",
                lede: "Asisten coding dengan senang hati memilihkan stack untukmu, dan jarang bilang berapa biaya hosting dari pilihan itu. Halaman ini memberi prompt pertama yang sudah menyebut framework, versi, dan runtime dari hasil terbaru, lengkap dengan angka di balik pilihannya, jadi kamu bisa menggantinya dengan sadar.",
                title: "Prompt tech stack untuk vibe coding",
            },
            meta: {
                description:
                    "Prompt pertama untuk asisten coding yang sudah menyebut framework, versi, dan runtime, dipilih dari hasil benchmark asli di mesin 2 CPU, 2 GB.",
                title: "Prompt tech stack untuk vibe coding · Saitobench",
            },
            prompt: [
                "Bangun app ini dengan {name}, versi {version}, di runtime {runtime}.",
                "Pakai framework dan runtime itu untuk seluruh proyek. Tanya aku dulu sebelum menambah server kedua, framework lain, atau layanan berbayar.",
                "Rencanakan untuk satu server dengan 2 CPU dan 2 GB RAM. Jelaskan cara menjalankannya di sana sebelum menulis file pertama.",
                "Kalau memilih library, utamakan yang dipakai di dokumentasi resmi framework-nya.",
            ],
            related: [
                "peringkat tech stack vibe coding",
                "framework yang tahan untuk SaaS",
                "cara tiap angka dihasilkan",
                "peringkat kecepatan mentah",
            ],
            sections: [
                {
                    body: [
                        "Salin ini sebagai pesan pertama di proyek baru, sebelum kamu menjelaskan satu fitur pun. Framework, versi, dan runtime-nya diisi dari file hasil, jadi prompt ini menyebut sesuatu yang benar-benar sudah diukur.",
                        "Sisa prompt menjaga asisten supaya tidak melenceng. Asisten cenderung menambah layanan saat tugasnya sulit, dan tiap layanan berarti satu hal lagi yang harus di-host dan dibayar.",
                    ],
                    title: "Prompt-nya",
                },
                {
                    body: [
                        "Pilihannya adalah stack dengan request JSON per detik paling banyak untuk tiap MB memori, dihitung hanya dari stack yang tidak pernah membuang request. Rasio itu dekat dengan yang diikuti tagihan hosting, karena biasanya memori yang menentukan ukuran server yang kamu sewa.",
                    ],
                    title: "Kenapa framework ini",
                },
                {
                    body: [
                        "Kalau pilihannya kurang cocok, tabel ini memuat rute JSON yang sama untuk semua stack, lengkap dengan latensi, CPU, memori, dan error. Stack yang butuh beberapa MB lebih tapi bahasanya sudah kamu kuasai bisa jadi prompt pertama yang lebih baik untukmu.",
                    ],
                    title: "Alternatif di rute yang sama",
                },
                {
                    body: [
                        "Banyak yang sudah punya dua nama di kepala. Halaman head-to-head ini menjajarkan pasangan yang paling sering dicari, masing-masing dengan kesimpulan yang bisa kamu tempel ke prompt sebagai alasan.",
                    ],
                    title: "Memilih di antara dua nama",
                },
            ],
            steps: [
                "Salin prompt di atas ke percakapan baru dengan asisten coding, sebelum meminta fitur apa pun.",
                "Biarkan ia menjelaskan cara menjalankan app di satu server 2 CPU, 2 GB, dan koreksi sebelum ia menulis kode.",
                "Kembali lagi setelah suite dijalankan ulang, karena prompt-nya ikut diperbarui dari hasil.",
            ],
        },
    },
    "fastest-frontend-framework": {
        en: {
            card: {
                line: "What each UI costs on a mid-range phone",
                title: "The fastest frontend framework",
            },
            closing: {
                cta: "See the browser chart with every stack",
                title: "The benchmarks page has the browser chart next to the server charts.",
            },
            faq: [
                {
                    a: "It is how long the page's main thread is busy after a click until the next frame is laid out. Chromium runs at 4x CPU throttle, so the numbers are closer to a mid-range phone than to a developer laptop.",
                    q: "What does client-side cost mean here?",
                },
                {
                    a: "No. The download size matters on a slow network, and the click timings matter once the page is open. A small bundle with a slow update, or the reverse, both show up in the table.",
                    q: "Is a smaller JavaScript bundle always faster?",
                },
                {
                    a: "Every app renders the same table of 1,000 rows and handles the same four buttons, built the way each framework is normally used, with its own router and production build. No fonts, images or third-party scripts load.",
                    q: "Are the pages the same in every framework?",
                },
                {
                    a: "The result file records the JavaScript the page downloads, compressed as served. A server-rendered page can keep its small script inline, which may show as no separate download.",
                    q: "Why do some stacks show very little JavaScript?",
                },
            ],
            hero: {
                cta: "Compare browser cost on the benchmarks page",
                lede: "A fast server doesn't help if the page then stalls on a phone. Each framework in the suite ships the same /client page, and Chromium times four actions on it with the CPU slowed 4x. Here are those timings and the JavaScript each page downloads, ranked from lightest to heaviest.",
                title: "The fastest frontend framework, timed in the browser",
            },
            meta: {
                description:
                    "Which frontend framework is lightest? The same 1,000-row page in Next.js, SvelteKit, TanStack Start, Laravel and more, timed at 4x CPU throttle.",
                title: "Fastest frontend framework, measured in a browser · Saitobench",
            },
            related: [
                "the full web app comparison",
                "server-side speed across all routes",
                "what vibe coders should run",
            ],
            sections: [
                {
                    body: [
                        "The four actions are create 1,000 rows, update every 10th row, filter to active rows and clear everything. Their median times add up to one number per framework, the time a user spends waiting on the main thread for the whole sequence.",
                        "Short bars mean the framework turns clicks into pixels with little work in between.",
                    ],
                    title: "Total time for four actions",
                },
                {
                    body: [
                        "Totals hide where the time goes. Some frameworks are quick to create rows and slower to update them, and the update step is the one a busy dashboard repeats most. The last column is the JavaScript the page downloads before any of this can run.",
                    ],
                    title: "Every action and the download size",
                },
                {
                    body: [
                        "Creating 1,000 rows is the heaviest step, close to what a page does when a long list or a data table first appears. It shows how each framework handles a burst of new elements.",
                    ],
                    title: "Rendering a long list from scratch",
                },
                {
                    body: [
                        "Updating every 10th row touches a small part of a large page. Frameworks that track exactly what changed can skip most of the table, which is what keeps a live feed or a form with many fields responsive.",
                    ],
                    title: "Small changes on a big page",
                },
            ],
            steps: [
                "Each framework builds its /client page in production mode, the way its docs suggest.",
                "Chromium loads it once to warm up, then times every click until the next frame is laid out, 3 runs at 4x CPU throttle.",
                "The median of each action goes into the result file with the page's JavaScript size, and this page ranks them.",
            ],
        },
        id: {
            card: {
                line: "Beban tiap UI di HP kelas menengah",
                title: "Framework frontend paling ringan",
            },
            closing: {
                cta: "Lihat grafik browser semua stack",
                title: "Halaman benchmark menaruh grafik browser di samping grafik server.",
            },
            faq: [
                {
                    a: "Lamanya main thread halaman sibuk setelah diklik sampai frame berikutnya selesai di-layout. Chromium jalan dengan CPU diperlambat 4x, jadi angkanya lebih dekat ke HP kelas menengah daripada laptop developer.",
                    q: "Beban di sisi client itu maksudnya apa?",
                },
                {
                    a: "Tidak. Ukuran unduhan berpengaruh di jaringan lambat, sedangkan waktu klik berpengaruh setelah halaman terbuka. Bundle kecil dengan update lambat, atau sebaliknya, sama-sama kelihatan di tabel.",
                    q: "Bundle JavaScript kecil selalu lebih cepat?",
                },
                {
                    a: "Semua app me-render tabel 1.000 baris yang sama dan menangani empat tombol yang sama, dibangun dengan cara framework itu biasa dipakai, lengkap dengan router dan build produksinya. Tidak ada font, gambar, atau script pihak ketiga.",
                    q: "Halamannya sama di semua framework?",
                },
                {
                    a: "File hasil mencatat JavaScript yang diunduh halaman, terkompresi seperti saat dikirim. Halaman yang di-render server bisa menaruh script kecilnya langsung di HTML, sehingga tidak tercatat sebagai unduhan terpisah.",
                    q: "Kenapa ada stack yang JavaScript-nya sangat kecil?",
                },
            ],
            hero: {
                cta: "Bandingkan beban browser di halaman benchmark",
                lede: "Server yang cepat tidak ada gunanya kalau halamannya tersendat di HP. Tiap framework di suite mengirim halaman /client yang sama, lalu Chromium mengukur empat aksi di sana dengan CPU diperlambat 4x. Ini waktu-waktunya dan JavaScript yang diunduh tiap halaman, diurutkan dari yang paling ringan.",
                title: "Framework frontend paling ringan, diukur di browser",
            },
            meta: {
                description:
                    "Framework frontend mana yang paling ringan? Halaman 1.000 baris yang sama di Next.js, SvelteKit, TanStack Start, Laravel, dan lainnya, dengan CPU diperlambat 4x.",
                title: "Framework frontend paling ringan, diuji di browser · Saitobench",
            },
            related: [
                "perbandingan untuk website lengkap",
                "kecepatan server di semua rute",
                "stack yang cocok untuk vibe coder",
            ],
            sections: [
                {
                    body: [
                        "Empat aksinya adalah bikin 1.000 baris, update tiap baris ke-10, filter baris aktif, dan hapus semuanya. Median waktunya dijumlahkan jadi satu angka per framework, yaitu lama pengguna menunggu main thread untuk seluruh urutan itu.",
                        "Batang pendek berarti framework itu mengubah klik jadi tampilan dengan sedikit kerja di antaranya.",
                    ],
                    title: "Total waktu empat aksi",
                },
                {
                    body: [
                        "Total menyembunyikan di mana waktunya habis. Ada framework yang cepat membuat baris tapi lebih lambat meng-update, padahal update yang paling sering diulang dashboard yang sibuk. Kolom terakhir adalah JavaScript yang diunduh halaman sebelum semua ini bisa jalan.",
                    ],
                    title: "Tiap aksi dan ukuran unduhan",
                },
                {
                    body: [
                        "Membuat 1.000 baris adalah langkah paling berat, mirip yang terjadi saat daftar panjang atau tabel data pertama kali muncul. Di sini kelihatan cara tiap framework menangani banyak elemen baru sekaligus.",
                    ],
                    title: "Me-render daftar panjang dari nol",
                },
                {
                    body: [
                        "Meng-update tiap baris ke-10 menyentuh sebagian kecil dari halaman besar. Framework yang melacak persis apa yang berubah bisa melewati sebagian besar tabel, dan itu yang menjaga feed live atau form dengan banyak field tetap responsif.",
                    ],
                    title: "Perubahan kecil di halaman besar",
                },
            ],
            steps: [
                "Tiap framework mem-build halaman /client-nya dalam mode produksi, sesuai saran dokumentasinya.",
                "Chromium membukanya sekali untuk pemanasan, lalu mengukur tiap klik sampai frame berikutnya selesai di-layout, 3 kali dengan CPU diperlambat 4x.",
                "Median tiap aksi masuk ke file hasil bersama ukuran JavaScript halaman, lalu halaman ini mengurutkannya.",
            ],
        },
    },
    "fastest-web-framework": {
        en: {
            card: {
                line: "Ranked on JSON, compute and server rendering",
                title: "The fastest web framework",
            },
            closing: {
                cta: "Pick your own routes on the benchmarks page",
                title: "Want the same ranking for only the frameworks on your shortlist?",
            },
            faq: [
                {
                    a: "The overall chart uses the geometric mean of requests per second on the three routes, so a framework can't win the ranking on one route alone. The route charts below it show where each lead comes from.",
                    q: "How is the fastest framework decided?",
                },
                {
                    a: "Yes, and it is labelled. Its SSR page may come from a page cache, as the contract allows for ISR variants, which says more about caching than about rendering. The JSON and processing routes are computed on every request for every stack.",
                    q: "Does the ISR build count?",
                },
                {
                    a: "There is no database in the test. Real apps often wait on queries, which narrows the gaps. Use the ranking to see how much headroom a framework leaves, then test with your own data.",
                    q: "Will my app be this fast?",
                },
                {
                    a: "It is updated whenever a framework is rerun on a newer version. The dates of each run are on the benchmarks page and in the result files.",
                    q: "Is this the 2026 ranking?",
                },
            ],
            hero: {
                cta: "See the full benchmarks",
                lede: "Every framework here runs alone in a container capped at 2 CPUs and 2 GB and takes the same three kinds of request at 1,024 open connections. The ranking below combines all three, then each route gets its own chart, so you can see whether a lead holds across the work or rests on one trick.",
                title: "The fastest web framework, ranked on three kinds of work",
            },
            meta: {
                description:
                    "Fastest web framework in 2026, measured: Laravel, Next.js, SvelteKit, TanStack Start and more ranked by requests per second and p99 latency on 2 CPU and 2 GB.",
                title: "Fastest web framework 2026, ranked · Saitobench",
            },
            related: [
                "how the ranking is produced",
                "Bun against Node on the same app",
                "speed in the browser instead of the server",
                "the stack ranking for vibe coding",
            ],
            sections: [
                {
                    body: [
                        "One number per framework, the geometric mean of its requests per second on the JSON, processing and SSR routes. A geometric mean keeps one very large number from drowning the other two, so a stack has to be quick at all three to rank high.",
                        "The ISR build stays out of this chart, because its SSR page can come from a cache instead of being rendered.",
                    ],
                    title: "Overall speed across all three routes",
                },
                {
                    body: [
                        "The JSON route returns 1,000 users, about 100 KB. It is the request most APIs and single-page apps make all day, and it mostly tests serialization and the HTTP layer of the framework.",
                    ],
                    title: "Serving a large JSON response",
                },
                {
                    body: [
                        "The SSR route renders a 100-row HTML table through the framework's own page system, Blade, Svelte or React components, or Go and Rust templates. It is the work behind every server-rendered page view.",
                        "An ISR build may answer this route from its page cache, which is why its bar can sit far from the rest.",
                    ],
                    title: "Rendering an HTML page",
                },
                {
                    body: [
                        "The processing route parses a 100 KB POST body, validates 1,000 users and does real CPU work for each. At 1,024 connections this is where the CPU cap bites hardest, and where some stacks start to drop requests instead of only slowing down.",
                    ],
                    title: "Validating and computing on a POST",
                },
                {
                    body: [
                        "Speed is also about the slowest requests. This chart shows the time the slowest 1 in 100 JSON requests took. A framework can post a high average and still leave a few visitors waiting seconds.",
                    ],
                    title: "The slowest requests on the JSON route",
                },
            ],
            steps: [
                "Every framework is built from its own Dockerfile and checked against the contract before any load is sent.",
                "Each route runs on a fresh container, with 5 seconds of warm-up and then 15 seconds at 1,024 connections from oha.",
                "Requests per second, latency, CPU, memory and errors go into a markdown file, and this ranking is rebuilt from it.",
            ],
        },
        id: {
            card: {
                line: "Diurutkan dari JSON, komputasi, dan render server",
                title: "Framework web tercepat",
            },
            closing: {
                cta: "Pilih rute sendiri di halaman benchmark",
                title: "Mau peringkat yang sama untuk framework di daftar pendekmu saja?",
            },
            faq: [
                {
                    a: "Grafik keseluruhan memakai rata-rata geometris request per detik dari tiga rute, jadi framework tidak bisa juara cuma dari satu rute. Grafik per rute di bawahnya menunjukkan dari mana keunggulan itu datang.",
                    q: "Bagaimana framework tercepat ditentukan?",
                },
                {
                    a: "Ikut, dan diberi label. Halaman SSR-nya boleh diambil dari cache halaman, seperti yang diizinkan kontrak untuk varian ISR, jadi angka itu lebih bercerita soal caching daripada soal render. Rute JSON dan pemrosesan dihitung di tiap request untuk semua stack.",
                    q: "Build ISR dihitung juga?",
                },
                {
                    a: "Tes ini tanpa database. App sungguhan sering menunggu query, dan itu mempersempit selisihnya. Pakai peringkat ini untuk melihat sisa ruang yang diberikan framework, lalu uji dengan data kamu sendiri.",
                    q: "App aku bakal secepat ini?",
                },
                {
                    a: "Peringkat diperbarui setiap ada framework yang diukur ulang di versi lebih baru. Tanggal tiap pengukuran ada di halaman benchmark dan di file hasil.",
                    q: "Ini peringkat tahun 2026?",
                },
            ],
            hero: {
                cta: "Lihat benchmark lengkap",
                lede: "Tiap framework di sini jalan sendirian di container yang dibatasi 2 CPU dan 2 GB, lalu menerima tiga jenis request yang sama dengan 1.024 koneksi terbuka. Peringkat di bawah menggabungkan ketiganya, lalu tiap rute dapat grafik sendiri, supaya kelihatan apakah keunggulannya merata atau cuma bertumpu di satu hal.",
                title: "Framework tercepat, diuji di tiga jenis kerja",
            },
            meta: {
                description:
                    "Framework web tercepat, hasil pengukuran: Laravel, Next.js, SvelteKit, TanStack Start, dan lainnya diurutkan dari request per detik dan latensi p99 di 2 CPU, 2 GB.",
                title: "Framework tercepat untuk web, diurutkan · Saitobench",
            },
            related: [
                "cara peringkat ini dibuat",
                "Bun melawan Node di app yang sama",
                "kecepatan di browser, bukan di server",
                "peringkat stack untuk vibe coding",
            ],
            sections: [
                {
                    body: [
                        "Satu angka per framework, yaitu rata-rata geometris request per detik di rute JSON, pemrosesan, dan SSR. Rata-rata geometris mencegah satu angka yang sangat besar menenggelamkan dua lainnya, jadi stack harus cepat di ketiganya untuk berada di atas.",
                        "Build ISR tidak masuk grafik ini, karena halaman SSR-nya bisa diambil dari cache, tidak di-render.",
                    ],
                    title: "Kecepatan keseluruhan di tiga rute",
                },
                {
                    body: [
                        "Rute JSON mengembalikan 1.000 user, sekitar 100 KB. Ini request yang dibuat API dan single-page app sepanjang hari, dan yang paling diuji adalah serialisasi serta lapisan HTTP framework.",
                    ],
                    title: "Mengirim respons JSON besar",
                },
                {
                    body: [
                        "Rute SSR me-render tabel HTML 100 baris lewat sistem halaman framework itu sendiri, entah Blade, komponen Svelte atau React, atau template Go dan Rust. Ini kerja di balik setiap tampilan halaman yang di-render server.",
                        "Build ISR boleh menjawab rute ini dari cache halamannya, makanya batangnya bisa jauh dari yang lain.",
                    ],
                    title: "Me-render halaman HTML",
                },
                {
                    body: [
                        "Rute pemrosesan mengurai body POST 100 KB, memvalidasi 1.000 user, dan melakukan kerja CPU sungguhan untuk tiap user. Di 1.024 koneksi, di sinilah batas CPU paling terasa, dan sebagian stack mulai membuang request, bukan cuma melambat.",
                    ],
                    title: "Validasi dan komputasi di POST",
                },
                {
                    body: [
                        "Kecepatan juga soal request yang paling lambat. Grafik ini menunjukkan waktu 1 dari 100 request JSON yang paling lambat. Framework bisa punya rata-rata tinggi tapi tetap membuat sebagian pengunjung menunggu beberapa detik.",
                    ],
                    title: "Request paling lambat di rute JSON",
                },
            ],
            steps: [
                "Tiap framework di-build dari Dockerfile-nya sendiri dan dicek terhadap kontrak sebelum beban dikirim.",
                "Tiap rute jalan di container baru, dengan pemanasan 5 detik lalu 15 detik di 1.024 koneksi dari oha.",
                "Request per detik, latensi, CPU, memori, dan error masuk ke file markdown, lalu peringkat ini dibangun ulang dari situ.",
            ],
        },
    },
    "framework-for-saas": {
        en: {
            card: {
                line: "JSON, heavy POSTs and failed requests",
                title: "The best framework for SaaS",
            },
            closing: {
                cta: "Open the processing route results",
                title: "Most SaaS pain shows up on the heavy route first. Start there.",
            },
            faq: [
                {
                    a: "A SaaS backend mostly answers JSON to its own dashboard, accepts large form or import payloads, and must not lose requests when a customer's batch job lands. The three routes and the error count cover those three needs.",
                    q: "What matters most in a framework for SaaS?",
                },
                {
                    a: "A dropped request is a failed save, a lost webhook or an error on a customer's screen. A slow request is annoying; a failed one is a support ticket. That is why this guide reads the errors column before the speed.",
                    q: "Why focus on failed requests?",
                },
                {
                    a: "No database is involved, so connection pools, ORMs and query time aren't measured. Those often decide SaaS performance, and they depend more on your schema than on the framework.",
                    q: "What does this leave out for SaaS?",
                },
                {
                    a: "Many teams run the dashboard and the API in one full-stack framework. If you split them, read the JSON and processing results for the API and the browser results for the dashboard.",
                    q: "Should the API and the dashboard use the same framework?",
                },
            ],
            hero: {
                cta: "See the processing route on the benchmarks page",
                lede: "A SaaS lives on three kinds of request: lists of records for the dashboard, heavy POSTs when a customer imports or saves a lot at once, and the promise that none of them get lost. This guide reads the benchmark through those three, starting with which stacks kept every request at 1,024 connections.",
                title: "The best framework for SaaS, judged by what a SaaS does",
            },
            meta: {
                description:
                    "Choosing a framework for a SaaS? See which stacks serve JSON fastest, handle heavy validated POSTs and never drop a request, measured on 2 CPU and 2 GB.",
                title: "Best framework for SaaS backends, measured · Saitobench",
            },
            related: [
                "frameworks for a full web app",
                "Laravel against the Node stacks",
                "how far one small server goes",
                "a stack shortlist for vibe coders",
            ],
            sections: [
                {
                    body: [
                        "Dashboards, tables and settings pages ask the backend for records again and again. The JSON route returns 1,000 users per request, larger than most dashboard calls, so it shows how each framework copes when payloads grow with your customers' data.",
                    ],
                    title: "Lists of records for the dashboard",
                },
                {
                    body: [
                        "Imports, bulk edits and billing runs send big bodies that must be parsed, validated and processed. The processing route does exactly that with 1,000 users and real CPU work per item, and one invalid item makes the whole request fail, as a strict API should.",
                        "Read the errors column first. Requests that fail under load are the ones customers report.",
                    ],
                    title: "Imports, bulk saves and billing runs",
                },
                {
                    body: [
                        "SaaS margins depend on how many tenants share one server. Peak memory over the three routes tells you how much of a 2 GB box the framework takes before your own code and data move in.",
                    ],
                    title: "Memory per instance",
                },
                {
                    body: [
                        "Server-rendered pages such as marketing pages, invoices or public status pages need to stay quick for every visitor, including the unlucky ones at the back of the queue. This chart shows how long the slowest 1 in 100 SSR requests waited when every page is rendered fresh.",
                    ],
                    title: "Pages that stay quick for everyone",
                },
            ],
            steps: [
                "Each framework serves the same in-memory users with no database, so only the framework is measured.",
                "oha sends JSON, validated POSTs and page requests at 1,024 connections, one route per fresh container.",
                "This page counts failed requests first, then ranks the stacks that kept every one.",
            ],
        },
        id: {
            card: {
                line: "JSON, POST berat, dan request gagal",
                title: "Framework terbaik untuk SaaS",
            },
            closing: {
                cta: "Buka hasil rute pemrosesan",
                title: "Masalah SaaS paling sering muncul di rute yang berat. Mulai dari sana.",
            },
            faq: [
                {
                    a: "Backend SaaS kebanyakan menjawab JSON untuk dashboard-nya sendiri, menerima payload form atau impor yang besar, dan tidak boleh kehilangan request saat job batch pelanggan masuk. Tiga rute dan jumlah error menjawab tiga kebutuhan itu.",
                    q: "Apa yang paling penting dari framework untuk SaaS?",
                },
                {
                    a: "Request yang dibuang berarti data gagal tersimpan, webhook hilang, atau error di layar pelanggan. Request lambat bikin kesal, request gagal bikin tiket support. Karena itu panduan ini membaca kolom error sebelum kecepatan.",
                    q: "Kenapa fokus ke request yang gagal?",
                },
                {
                    a: "Tidak ada database, jadi connection pool, ORM, dan waktu query tidak diukur. Hal-hal itu sering menentukan performa SaaS, dan lebih bergantung pada skema kamu daripada framework-nya.",
                    q: "Apa yang tidak terukur untuk SaaS?",
                },
                {
                    a: "Banyak tim menjalankan dashboard dan API dalam satu framework full-stack. Kalau dipisah, baca hasil JSON dan pemrosesan untuk API, dan hasil browser untuk dashboard.",
                    q: "API dan dashboard sebaiknya satu framework?",
                },
            ],
            hero: {
                cta: "Lihat rute pemrosesan di halaman benchmark",
                lede: "SaaS hidup dari tiga jenis request: daftar data untuk dashboard, POST berat saat pelanggan mengimpor atau menyimpan banyak data sekaligus, dan jaminan bahwa tidak ada yang hilang. Panduan ini membaca benchmark lewat tiga hal itu, dimulai dari stack mana yang menyelesaikan semua request di 1.024 koneksi.",
                title: "Framework terbaik untuk SaaS, dinilai dari kerja SaaS",
            },
            meta: {
                description:
                    "Memilih framework untuk SaaS? Lihat stack yang paling cepat melayani JSON, kuat menahan POST berat tervalidasi, dan tidak membuang request, di 2 CPU dan 2 GB.",
                title: "Framework terbaik untuk SaaS, diukur · Saitobench",
            },
            related: [
                "framework untuk website lengkap",
                "Laravel dibandingkan stack Node",
                "seberapa jauh satu server kecil sanggup",
                "daftar pendek stack untuk vibe coder",
            ],
            sections: [
                {
                    body: [
                        "Dashboard, tabel, dan halaman pengaturan meminta data ke backend berulang kali. Rute JSON mengembalikan 1.000 user per request, lebih besar dari kebanyakan panggilan dashboard, jadi kelihatan cara tiap framework bertahan saat payload ikut membesar bersama data pelanggan.",
                    ],
                    title: "Daftar data untuk dashboard",
                },
                {
                    body: [
                        "Impor, edit massal, dan proses tagihan mengirim body besar yang harus diurai, divalidasi, dan diproses. Rute pemrosesan melakukan persis itu dengan 1.000 user dan kerja CPU sungguhan per item, dan satu item yang tidak valid membuat seluruh request gagal, seperti API yang ketat.",
                        "Baca kolom error lebih dulu. Request yang gagal saat beban tinggi itulah yang dilaporkan pelanggan.",
                    ],
                    title: "Impor, simpan massal, dan tagihan",
                },
                {
                    body: [
                        "Margin SaaS bergantung pada berapa tenant yang berbagi satu server. Memori puncak di tiga rute menunjukkan berapa bagian dari mesin 2 GB yang diambil framework sebelum kode dan data kamu masuk.",
                    ],
                    title: "Memori per instance",
                },
                {
                    body: [
                        "Halaman yang di-render server, seperti landing page, invoice, atau halaman status publik, harus tetap cepat untuk semua pengunjung, termasuk yang kebagian antrean paling belakang. Grafik ini menunjukkan lama 1 dari 100 request SSR paling lambat menunggu saat tiap halaman di-render baru.",
                    ],
                    title: "Halaman yang tetap cepat untuk semua orang",
                },
            ],
            steps: [
                "Tiap framework melayani data user yang sama di memori tanpa database, jadi yang diukur hanya framework-nya.",
                "oha mengirim JSON, POST tervalidasi, dan request halaman di 1.024 koneksi, satu rute per container baru.",
                "Halaman ini menghitung request gagal lebih dulu, lalu mengurutkan stack yang tidak kehilangan satu pun.",
            ],
        },
    },
    "framework-for-web-apps": {
        en: {
            card: {
                line: "Server pages and browser cost, together",
                title: "The best framework for a web app",
            },
            closing: {
                cta: "Compare the SSR route for every stack",
                title: "Narrowed it down to two? The head-to-head pages settle it route by route.",
            },
            faq: [
                {
                    a: "A web app renders pages on the server, then keeps working in the browser as people click around. A framework can be quick at one and heavy at the other, so this guide puts both on the same page.",
                    q: "Why look at the server and the browser together?",
                },
                {
                    a: "The ISR build may serve the SSR page from its cache. That is a real option for pages that change rarely, but it isn't the same work as rendering fresh, so it is left out of the first chart and kept in the table.",
                    q: "Why is the ISR build left out of the rendering chart?",
                },
                {
                    a: "Laravel renders on the server with Blade and fits classic multi-page apps. The JavaScript frameworks add a client-side router and components. The browser numbers show what that extra layer costs on a slow phone.",
                    q: "Is Laravel a fair comparison with Next.js or SvelteKit?",
                },
                {
                    a: "Yes. A website is a web app with fewer moving parts, so the rendering chart matters most and the processing chart matters less. Forms that save a lot of data at once bring the processing route back into play.",
                    q: "Does this apply to a plain website too?",
                },
            ],
            hero: {
                cta: "See the SSR route on the benchmarks page",
                lede: "Building a web app means two jobs: rendering pages on the server fast enough for every visitor, and keeping the page light once it reaches a phone. This guide puts both side by side for every full-stack framework in the suite, so you can see which ones are good at both and which trade one for the other.",
                title: "The best framework for building a web app",
            },
            meta: {
                description:
                    "Which framework to build a web app or website with? Server rendering speed and browser cost for Next.js, SvelteKit, TanStack Start and Laravel, measured.",
                title: "Best framework for building a web app · Saitobench",
            },
            related: [
                "the SaaS angle with failed requests",
                "the lightest frontend in the browser",
                "Laravel or a Node stack",
                "a stack list for vibe coding",
            ],
            sections: [
                {
                    body: [
                        "Every stack here renders the same 100-row table through its own page system on every request, with no page cache. That is the work a server does for each first visit, each shared link and each search engine crawl.",
                    ],
                    title: "Rendering pages fresh on the server",
                },
                {
                    body: [
                        "The table adds the latency, CPU, memory and error count behind the chart. Watch the p99 column, the slowest 1 in 100 page loads, since a page that is fast on average and slow for a few visitors still loses those visitors.",
                    ],
                    title: "The whole SSR picture",
                },
                {
                    body: [
                        "Once the page is open, every click runs in the browser. This chart adds up the time for four common actions on a 1,000-row table with the CPU slowed 4x, close to what a mid-range phone feels.",
                    ],
                    title: "What the page costs in the browser",
                },
                {
                    body: [
                        "Web apps also save things. Forms, uploads and settings pages end up as POST requests that need parsing and validation. The processing route is a heavy version of that, and shows how each framework copes when saves pile up.",
                    ],
                    title: "Saving data from forms",
                },
            ],
            steps: [
                "Each framework builds a page and a /client app in production mode, the way its documentation suggests.",
                "oha loads the SSR and POST routes on the server while Chromium times clicks on the /client page separately.",
                "This guide joins both result sets so the server and browser costs read side by side.",
            ],
        },
        id: {
            card: {
                line: "Halaman server dan beban browser, sekaligus",
                title: "Framework terbaik untuk membuat website",
            },
            closing: {
                cta: "Bandingkan rute SSR semua stack",
                title: "Tinggal dua pilihan? Halaman head-to-head membandingkannya per rute.",
            },
            faq: [
                {
                    a: "Website modern me-render halaman di server, lalu tetap bekerja di browser saat orang mengklik. Framework bisa cepat di satu sisi dan berat di sisi lain, jadi panduan ini menaruh keduanya di satu halaman.",
                    q: "Kenapa server dan browser dilihat bersamaan?",
                },
                {
                    a: "Build ISR boleh mengambil halaman SSR dari cache-nya. Itu pilihan nyata untuk halaman yang jarang berubah, tapi kerjanya beda dengan render baru, jadi ia dikeluarkan dari grafik pertama dan tetap ada di tabel.",
                    q: "Kenapa build ISR tidak ada di grafik render?",
                },
                {
                    a: "Laravel me-render di server dengan Blade dan cocok untuk app multi-halaman klasik. Framework JavaScript menambah router dan komponen di sisi client. Angka browser menunjukkan biaya lapisan tambahan itu di HP yang lambat.",
                    q: "Adil membandingkan Laravel dengan Next.js atau SvelteKit?",
                },
                {
                    a: "Berlaku. Website biasa adalah web app dengan bagian bergerak lebih sedikit, jadi grafik render paling penting dan grafik pemrosesan kurang penting. Form yang menyimpan banyak data sekaligus membuat rute pemrosesan relevan lagi.",
                    q: "Apakah ini berlaku untuk website company profile?",
                },
            ],
            hero: {
                cta: "Lihat rute SSR di halaman benchmark",
                lede: "Membuat website berarti dua pekerjaan: me-render halaman di server cukup cepat untuk semua pengunjung, dan menjaga halaman tetap ringan begitu sampai di HP. Panduan ini menjajarkan keduanya untuk setiap framework full-stack di suite, supaya kelihatan mana yang kuat di dua-duanya dan mana yang mengorbankan salah satu.",
                title: "Framework terbaik untuk membuat website",
            },
            meta: {
                description:
                    "Framework apa untuk membuat website atau web app? Kecepatan render di server dan beban di browser untuk Next.js, SvelteKit, TanStack Start, dan Laravel.",
                title: "Framework terbaik untuk membuat website · Saitobench",
            },
            related: [
                "sudut pandang SaaS dan request gagal",
                "frontend paling ringan di browser",
                "Laravel atau stack Node",
                "daftar stack untuk vibe coding",
            ],
            sections: [
                {
                    body: [
                        "Semua stack di sini me-render tabel 100 baris yang sama lewat sistem halamannya sendiri di tiap request, tanpa cache halaman. Itu kerja server untuk setiap kunjungan pertama, setiap link yang dibagikan, dan setiap crawl mesin pencari.",
                    ],
                    title: "Render halaman baru di server",
                },
                {
                    body: [
                        "Tabel ini menambahkan latensi, CPU, memori, dan jumlah error di balik grafiknya. Perhatikan kolom p99, 1 dari 100 halaman yang paling lambat, karena halaman yang cepat rata-ratanya tapi lambat untuk sebagian pengunjung tetap kehilangan pengunjung itu.",
                    ],
                    title: "Gambaran lengkap SSR",
                },
                {
                    body: [
                        "Setelah halaman terbuka, setiap klik dijalankan di browser. Grafik ini menjumlahkan waktu empat aksi umum di tabel 1.000 baris dengan CPU diperlambat 4x, mendekati yang dirasakan HP kelas menengah.",
                    ],
                    title: "Beban halaman di browser",
                },
                {
                    body: [
                        "Website juga menyimpan data. Form, upload, dan halaman pengaturan berakhir sebagai request POST yang perlu diurai dan divalidasi. Rute pemrosesan adalah versi berat dari itu, dan menunjukkan cara tiap framework bertahan saat data yang disimpan menumpuk.",
                    ],
                    title: "Menyimpan data dari form",
                },
            ],
            steps: [
                "Tiap framework mem-build halaman dan app /client dalam mode produksi, sesuai saran dokumentasinya.",
                "oha membebani rute SSR dan POST di server, sementara Chromium mengukur klik di halaman /client secara terpisah.",
                "Panduan ini menggabungkan dua kumpulan hasil itu supaya biaya server dan browser terbaca berdampingan.",
            ],
        },
    },
    "laravel-vs-node": {
        en: {
            card: {
                line: "PHP, its Rust and Go ports, and the Node stacks",
                title: "Laravel vs Node.js",
            },
            closing: {
                cta: "Compare Laravel with the Node stacks",
                title: "The benchmarks page opens with exactly these stacks picked.",
            },
            faq: [
                {
                    a: "Laravel runs on Octane with FrankenPHP and two workers, so the app stays booted between requests instead of starting fresh for each one. That is Laravel's own way of serving an app from a long-running server.",
                    q: "How is Laravel run in this test?",
                },
                {
                    a: "They are official ports that bring Laravel's routing, handlers and views to Rust and Go. They are listed separately so you can see what the same structure gains when the language underneath changes.",
                    q: "What are Laravel for Rust and Laravel for Go?",
                },
                {
                    a: "Node.js is a runtime, not a framework, so this guide compares Laravel with the frameworks that run on Node in the suite: Next.js, SvelteKit, TanStack Start and a plain Vite + Svelte server.",
                    q: "Which Node.js framework is Laravel compared with?",
                },
                {
                    a: "If your team writes PHP well, Laravel's ecosystem and the speed of your team may matter more than any number here. If you start from zero, the charts show what each choice costs on the same small server.",
                    q: "Should I pick Laravel or Node.js?",
                },
            ],
            hero: {
                cta: "Compare these stacks on the benchmarks page",
                lede: "Laravel or Node.js is usually a question about language and ecosystem, but it is also a question about how much one server can carry. Here Laravel on PHP meets every stack in the suite that runs on Node, with Laravel's own Rust and Go ports alongside, all on 2 CPUs and 2 GB.",
                title: "Laravel vs Node.js, measured on the same box",
            },
            meta: {
                description:
                    "Laravel vs Node.js measured: Laravel on PHP, plus its Rust and Go ports, against Next.js, SvelteKit and TanStack Start on the same 2 CPU, 2 GB server.",
                title: "Laravel vs Node.js performance compared · Saitobench",
            },
            related: [
                "which stack fits a SaaS",
                "the web app framework comparison",
                "Bun against Node",
                "the overall speed ranking",
            ],
            sections: [
                {
                    body: [
                        "This chart keeps Laravel on PHP and every stack whose result reports Node as its runtime. All of them return the same 1,000 users as JSON, the request behind most APIs and admin panels.",
                    ],
                    title: "Laravel and the Node stacks on JSON",
                },
                {
                    body: [
                        "Laravel renders the 100-row table with Blade; the Node frameworks use Svelte or React components. Server rendering is where Laravel apps spend much of their time, so this is the route a classic Laravel site cares about most.",
                    ],
                    title: "Blade against components on rendered pages",
                },
                {
                    body: [
                        "Laravel's ports to Rust and Go keep the same routing and handler style with a compiled language underneath. Comparing the three shows how much of Laravel's speed comes from PHP itself rather than from the framework's design.",
                    ],
                    title: "Laravel on PHP, Rust and Go",
                },
                {
                    body: [
                        "Memory decides how many apps share one server. PHP workers, a Go binary and a Node process hold memory in different ways, and the peak over all three routes is what your hosting plan needs to cover.",
                    ],
                    title: "Memory on a shared server",
                },
            ],
            steps: [
                "Laravel runs on Octane with FrankenPHP, its ports as compiled binaries, and each Node stack as its docs suggest.",
                "Every app answers the same JSON, POST and HTML routes at 1,024 connections on 2 CPUs and 2 GB.",
                "This guide groups the results by language and runtime and writes the comparison from them.",
            ],
        },
        id: {
            card: {
                line: "PHP, versi Rust dan Go-nya, dan stack Node",
                title: "Laravel atau Node.js",
            },
            closing: {
                cta: "Bandingkan Laravel dengan stack Node",
                title: "Halaman benchmark terbuka dengan stack-stack ini sudah terpilih.",
            },
            faq: [
                {
                    a: "Laravel jalan di Octane dengan FrankenPHP dan dua worker, jadi app tetap menyala di antara request, tidak dimulai ulang tiap request. Itu cara Laravel sendiri untuk melayani app dari server yang terus berjalan.",
                    q: "Laravel dijalankan seperti apa di tes ini?",
                },
                {
                    a: "Itu port resmi yang membawa routing, handler, dan view ala Laravel ke Rust dan Go. Keduanya dicantumkan terpisah supaya kelihatan apa yang didapat struktur yang sama saat bahasa di bawahnya berganti.",
                    q: "Apa itu Laravel for Rust dan Laravel for Go?",
                },
                {
                    a: "Node.js adalah runtime, bukan framework, jadi panduan ini membandingkan Laravel dengan framework yang jalan di Node di suite: Next.js, SvelteKit, TanStack Start, dan server Vite + Svelte polos.",
                    q: "Laravel dibandingkan dengan framework Node.js yang mana?",
                },
                {
                    a: "Kalau timmu sudah fasih PHP, ekosistem Laravel dan kecepatan kerja tim bisa lebih penting daripada angka apa pun di sini. Kalau mulai dari nol, grafiknya menunjukkan biaya tiap pilihan di server kecil yang sama.",
                    q: "Jadi pilih Laravel atau Node.js?",
                },
            ],
            hero: {
                cta: "Bandingkan stack ini di halaman benchmark",
                lede: "Laravel atau Node.js biasanya soal bahasa dan ekosistem, tapi juga soal seberapa banyak beban yang sanggup ditanggung satu server. Di sini Laravel di PHP bertemu setiap stack di suite yang jalan di Node, ditemani versi Rust dan Go dari Laravel sendiri, semuanya di 2 CPU dan 2 GB.",
                title: "Laravel atau Node.js, diukur di mesin yang sama",
            },
            meta: {
                description:
                    "Laravel atau Node.js? Laravel di PHP, plus versi Rust dan Go-nya, melawan Next.js, SvelteKit, dan TanStack Start di server 2 CPU, 2 GB yang sama.",
                title: "Laravel atau Node.js, perbandingan performanya · Saitobench",
            },
            related: [
                "stack yang cocok untuk SaaS",
                "perbandingan framework untuk website",
                "Bun melawan Node",
                "peringkat kecepatan keseluruhan",
            ],
            sections: [
                {
                    body: [
                        "Grafik ini berisi Laravel di PHP dan semua stack yang hasilnya tercatat jalan di Node. Semuanya mengembalikan 1.000 user yang sama dalam JSON, request di balik kebanyakan API dan panel admin.",
                    ],
                    title: "Laravel dan stack Node di JSON",
                },
                {
                    body: [
                        "Laravel me-render tabel 100 baris dengan Blade, sedangkan framework Node memakai komponen Svelte atau React. Render di server adalah tempat app Laravel menghabiskan banyak waktunya, jadi rute inilah yang paling penting untuk situs Laravel klasik.",
                    ],
                    title: "Blade melawan komponen saat render halaman",
                },
                {
                    body: [
                        "Port Laravel ke Rust dan Go mempertahankan gaya routing dan handler yang sama dengan bahasa terkompilasi di bawahnya. Membandingkan ketiganya menunjukkan seberapa banyak kecepatan Laravel ditentukan oleh PHP, dan seberapa banyak oleh desain framework-nya.",
                    ],
                    title: "Laravel di PHP, Rust, dan Go",
                },
                {
                    body: [
                        "Memori menentukan berapa app yang bisa berbagi satu server. Worker PHP, binary Go, dan proses Node memegang memori dengan cara berbeda, dan puncaknya di tiga rute itulah yang harus ditanggung paket hosting kamu.",
                    ],
                    title: "Memori di server bersama",
                },
            ],
            steps: [
                "Laravel jalan di Octane dengan FrankenPHP, port-nya sebagai binary terkompilasi, dan tiap stack Node sesuai dokumentasinya.",
                "Semua app menjawab rute JSON, POST, dan HTML yang sama di 1.024 koneksi dengan 2 CPU dan 2 GB.",
                "Panduan ini mengelompokkan hasil berdasarkan bahasa dan runtime, lalu menulis perbandingannya dari situ.",
            ],
        },
    },
    "small-server-capacity": {
        en: {
            card: {
                line: "Requests a second on 2 CPUs and 2 GB",
                title: "How much traffic a small server handles",
            },
            closing: {
                cta: "See the SSR route for every stack",
                title: "The benchmarks page shows the same capped box for every route.",
            },
            faq: [
                {
                    a: "It is a common entry-level cloud server and close to what many cheap VPS plans offer. Every app is capped with Docker to exactly that, so the numbers describe what fits in a small, affordable box.",
                    q: "Why 2 CPUs and 2 GB?",
                },
                {
                    a: "Not directly. One visitor loads several pages and many assets, and most of them aren't all active at once. Use requests per second to compare stacks, then estimate your own pages per visit and peak hour.",
                    q: "Can I turn requests per second into users?",
                },
                {
                    a: "A database usually becomes the bottleneck before the framework does, which narrows the gaps shown here. The numbers say how much headroom the framework leaves for your queries, not how fast your whole app will be.",
                    q: "What about the database?",
                },
                {
                    a: "1,024 open connections is more than a 2 CPU box should take, on purpose. It shows how each framework behaves when saturated: whether it keeps finishing requests, or starts dropping them.",
                    q: "Why test at 1,024 connections?",
                },
            ],
            hero: {
                cta: "See the SSR results on the benchmarks page",
                lede: "Before you upgrade a server, it helps to know how much the one you have can carry. Every framework here runs on the same small box, 2 CPUs and 2 GB of RAM, and the table below turns its results into requests a second and a minute so you can size your server against real numbers.",
                title: "How much traffic can a small server handle?",
            },
            meta: {
                description:
                    "How many requests can a 2 CPU, 2 GB server handle? Real throughput per minute, memory and failed requests for nine web frameworks under heavy load.",
                title: "How much traffic can a 2 CPU, 2 GB server handle · Saitobench",
            },
            related: [
                "the stack that fits a vibe-coded app",
                "Bun or Node on a small box",
                "what a SaaS needs from it",
                "Laravel compared with Node",
            ],
            sections: [
                {
                    body: [
                        "Each row is one framework rendering an HTML page on the capped box. Requests a minute is the same rate times sixty, an easier unit to hold against analytics that count page views per minute or per hour.",
                        "The errors column matters as much as the speed. A stack that drops requests has found its ceiling. An ISR build may answer from its page cache, so its row shows what caching adds rather than rendering speed.",
                    ],
                    title: "Pages a second and a minute",
                },
                {
                    body: [
                        "The memory cap is 2 GB. What the framework uses at peak is memory your database, cache and background jobs can't have. A framework that stays small leaves room to run the whole app on one machine for longer.",
                    ],
                    title: "How much of 2 GB is left",
                },
                {
                    body: [
                        "The box has two cores. Some stacks use both, some run JavaScript on one. Requests per busy core shows how much each framework does with the CPU it actually uses, and hints at what a second worker or process could add.",
                    ],
                    title: "Using both cores",
                },
                {
                    body: [
                        "The JSON route is the lighter, more common request in an API-backed app. This table gives its throughput, latency, CPU, memory and errors for every stack, so you can see how far the same server goes when the work is lighter than a full page.",
                    ],
                    title: "The same box on API requests",
                },
            ],
            steps: [
                "Each app runs in Docker with --cpus=2 and --memory=2g, the same as a small cloud server.",
                "oha, on its own 4 CPUs, keeps 1,024 connections open for 15 seconds per route.",
                "The result files give requests a second; this page adds the per-minute view and the errors.",
            ],
        },
        id: {
            card: {
                line: "Request per detik di 2 CPU dan 2 GB",
                title: "Server kecil kuat berapa user?",
            },
            closing: {
                cta: "Lihat rute SSR semua stack",
                title: "Halaman benchmark menunjukkan mesin terbatas yang sama untuk tiap rute.",
            },
            faq: [
                {
                    a: "Itu ukuran server cloud kelas pemula yang umum, mirip yang ditawarkan banyak paket VPS murah. Tiap app dibatasi persis segitu dengan Docker, jadi angkanya menggambarkan yang muat di server kecil dan terjangkau.",
                    q: "Kenapa 2 CPU dan 2 GB?",
                },
                {
                    a: "Tidak langsung. Satu pengunjung membuka beberapa halaman dan banyak aset, dan tidak semua pengunjung aktif bersamaan. Pakai request per detik untuk membandingkan stack, lalu perkirakan jumlah halaman per kunjungan dan jam sibuk kamu sendiri.",
                    q: "Request per detik bisa diubah jadi jumlah user?",
                },
                {
                    a: "Database biasanya jadi hambatan lebih dulu daripada framework, dan itu mempersempit selisih di sini. Angkanya menunjukkan sisa ruang yang diberikan framework untuk query kamu, bukan kecepatan app secara keseluruhan.",
                    q: "Bagaimana dengan database?",
                },
                {
                    a: "1.024 koneksi terbuka memang lebih dari yang sanggup ditanggung mesin 2 CPU, dan itu sengaja. Jadi kelihatan cara tiap framework bersikap saat kewalahan, tetap menyelesaikan request atau mulai membuangnya.",
                    q: "Kenapa diuji di 1.024 koneksi?",
                },
            ],
            hero: {
                cta: "Lihat hasil SSR di halaman benchmark",
                lede: "Sebelum upgrade server, ada baiknya tahu berapa beban yang sanggup ditanggung server yang sekarang. Tiap framework di sini jalan di mesin kecil yang sama, 2 CPU dan 2 GB RAM, lalu tabel di bawah mengubah hasilnya jadi request per detik dan per menit, supaya kamu bisa menakar server dengan angka sungguhan.",
                title: "Server kecil kuat berapa user?",
            },
            meta: {
                description:
                    "Server 2 CPU, 2 GB kuat menampung berapa request? Throughput per menit, memori, dan request gagal dari sembilan framework web di bawah beban berat.",
                title: "Server kecil 2 CPU, 2 GB kuat berapa user · Saitobench",
            },
            related: [
                "stack untuk app hasil vibe coding",
                "Bun atau Node di server kecil",
                "kebutuhan SaaS dari server",
                "Laravel dibandingkan Node",
            ],
            sections: [
                {
                    body: [
                        "Tiap baris adalah satu framework yang me-render halaman HTML di mesin terbatas. Request per menit adalah angka yang sama dikali enam puluh, satuan yang lebih mudah disandingkan dengan analytics yang menghitung pageview per menit atau per jam.",
                        "Kolom error sama pentingnya dengan kecepatan. Stack yang mulai membuang request sudah sampai di batasnya. Build ISR boleh menjawab dari cache halamannya, jadi barisnya menunjukkan tambahan dari caching, bukan kecepatan render.",
                    ],
                    title: "Halaman per detik dan per menit",
                },
                {
                    body: [
                        "Batas memorinya 2 GB. Yang dipakai framework saat puncak adalah memori yang tidak bisa dipakai database, cache, dan job di belakang layar. Framework yang tetap kecil memberi ruang untuk menjalankan seluruh app di satu mesin lebih lama.",
                    ],
                    title: "Sisa dari 2 GB",
                },
                {
                    body: [
                        "Mesinnya punya dua core. Ada stack yang memakai keduanya, ada yang menjalankan JavaScript di satu core. Request per core sibuk menunjukkan seberapa banyak kerja tiap framework dengan CPU yang benar-benar dipakai, dan memberi gambaran tambahan dari worker atau proses kedua.",
                    ],
                    title: "Memakai kedua core",
                },
                {
                    body: [
                        "Rute JSON adalah request yang lebih ringan dan lebih umum di app yang memakai API. Tabel ini memuat throughput, latensi, CPU, memori, dan error untuk semua stack, jadi kelihatan seberapa jauh server yang sama sanggup saat kerjanya lebih ringan dari halaman penuh.",
                    ],
                    title: "Mesin yang sama untuk request API",
                },
            ],
            steps: [
                "Tiap app jalan di Docker dengan --cpus=2 dan --memory=2g, sama seperti server cloud kecil.",
                "oha, di 4 CPU miliknya sendiri, menahan 1.024 koneksi selama 15 detik per rute.",
                "File hasil memberi request per detik, lalu halaman ini menambahkan hitungan per menit dan error-nya.",
            ],
        },
    },
    "tech-stack-for-vibe-coding": {
        en: {
            card: {
                line: "Speed and memory on one small server",
                title: "The best tech stack for vibe coding",
            },
            closing: {
                cta: "Compare every stack",
                title: "Pick the stack now, before the first prompt picks it for you.",
            },
            faq: [
                {
                    a: "The one that serves the most requests from the smallest server, among the ones your assistant writes well. This page ranks the first part; the second is something you can test in a weekend by asking for a small app in two of them.",
                    q: "What is the best tech stack for vibe coding?",
                },
                {
                    a: "Vibe-coded apps tend to be launched fast and hosted cheaply, often on one small server. The framework decides how many visitors that server holds before you pay for a bigger one, and swapping it later means a rewrite.",
                    q: "Why does the stack matter if the assistant writes the code?",
                },
                {
                    a: "No. This benchmark measures what each framework costs to run, not how well a coding assistant writes it. Popular frameworks tend to be written well because there is more code to learn from.",
                    q: "Does this test how well an assistant writes each framework?",
                },
                {
                    a: "Name it in your first prompt, with the version and runtime. The prompt guide gives you a ready one built from these results.",
                    q: "How do I make the assistant use the stack I picked?",
                },
            ],
            hero: {
                cta: "Compare every stack",
                lede: "When you vibe code, the assistant picks the stack unless you do, and that choice decides how many visitors one small server can hold. This page ranks every framework in the suite on the two numbers that decide your hosting bill: how many requests it serves and how much memory it needs to do it.",
                title: "The best tech stack for vibe coding",
            },
            meta: {
                description:
                    "The best tech stack for vibe coding, ranked by real numbers: requests per second and memory for Laravel, Next.js, SvelteKit and more on one small server.",
                title: "Best tech stack for vibe coding, by the numbers · Saitobench",
            },
            related: [
                "a ready first prompt with the stack named",
                "what a 2 CPU server can carry",
                "the outright fastest frameworks",
                "a framework for a SaaS idea",
            ],
            sections: [
                {
                    body: [
                        "Most apps an assistant builds are a frontend talking to JSON endpoints. This chart shows how many lists of 1,000 users each framework returns per second on the same 2 CPU, 2 GB box, with 1,024 connections waiting.",
                        "More requests per second means more visitors before the server starts to queue them.",
                    ],
                    title: "Requests served on one small server",
                },
                {
                    body: [
                        "Cheap hosting plans are sold by memory. The bars show the most memory each app reached across all three routes; the cap is 2 GB, and whatever the framework takes is gone before your own data arrives.",
                    ],
                    title: "Memory, which is what you pay for",
                },
                {
                    body: [
                        "Speed and memory together say how much work you get per unit of server. This chart divides JSON requests per second by the memory used on that route. It is the closest single number to value for money on a small host.",
                    ],
                    title: "Work per MB of memory",
                },
                {
                    body: [
                        "Assistants often reach for the same few frameworks. If yours suggested one of these, the head-to-head pages show it against the obvious alternative with a verdict for each route.",
                    ],
                    title: "The frameworks assistants suggest most",
                },
            ],
            steps: [
                "Every framework is written the way its docs suggest and runs alone, capped at 2 CPUs and 2 GB.",
                "The same three routes are loaded at 1,024 connections, and the browser cost is timed separately.",
                "This page ranks speed and memory from the result files and names the leaders in the verdict above.",
            ],
        },
        id: {
            card: {
                line: "Kecepatan dan memori di satu server kecil",
                title: "Tech stack vibe coding",
            },
            closing: {
                cta: "Bandingkan semua stack",
                title: "Tentukan stack sekarang, sebelum prompt pertama yang menentukannya untukmu.",
            },
            faq: [
                {
                    a: "Yang melayani request paling banyak dari server paling kecil, di antara yang ditulis dengan baik oleh asisten kamu. Halaman ini mengurutkan bagian pertama; bagian kedua bisa kamu uji dalam satu akhir pekan dengan meminta app kecil di dua framework.",
                    q: "Tech stack apa yang paling cocok untuk vibe coding?",
                },
                {
                    a: "App hasil vibe coding biasanya diluncurkan cepat dan di-host murah, sering di satu server kecil. Framework menentukan berapa pengunjung yang muat di server itu sebelum kamu harus bayar yang lebih besar, dan menggantinya nanti berarti menulis ulang.",
                    q: "Kenapa stack penting kalau kodenya ditulis asisten?",
                },
                {
                    a: "Tidak. Benchmark ini mengukur biaya menjalankan tiap framework, bukan seberapa bagus asisten coding menulisnya. Framework populer cenderung ditulis dengan baik karena contoh kodenya lebih banyak.",
                    q: "Apakah ini menguji kemampuan asisten menulis tiap framework?",
                },
                {
                    a: "Sebut di prompt pertama, lengkap dengan versi dan runtime. Panduan prompt memberi contoh siap pakai yang disusun dari hasil ini.",
                    q: "Bagaimana supaya asisten memakai stack pilihanku?",
                },
            ],
            hero: {
                cta: "Bandingkan semua stack",
                lede: "Saat vibe coding, asisten yang memilih stack kalau kamu tidak memilih, dan pilihan itu menentukan berapa pengunjung yang muat di satu server kecil. Halaman ini mengurutkan semua framework di suite dari dua angka yang menentukan tagihan hosting: berapa request yang dilayani dan berapa memori yang dibutuhkan.",
                title: "Tech stack vibe coding yang paling hemat server",
            },
            meta: {
                description:
                    "Tech stack vibe coding diurutkan dari angka asli: request per detik dan memori untuk Laravel, Next.js, SvelteKit, dan lainnya di satu server kecil.",
                title: "Tech stack vibe coding, dilihat dari angkanya · Saitobench",
            },
            related: [
                "prompt pertama yang sudah menyebut stack",
                "beban yang sanggup ditanggung server 2 CPU",
                "framework yang paling cepat",
                "framework untuk ide SaaS",
            ],
            sections: [
                {
                    body: [
                        "Kebanyakan app buatan asisten adalah frontend yang berbicara dengan endpoint JSON. Grafik ini menunjukkan berapa daftar 1.000 user yang dikembalikan tiap framework per detik di mesin 2 CPU, 2 GB yang sama, dengan 1.024 koneksi menunggu.",
                        "Makin banyak request per detik, makin banyak pengunjung sebelum server mulai mengantrekan mereka.",
                    ],
                    title: "Request yang dilayani satu server kecil",
                },
                {
                    body: [
                        "Paket hosting murah dijual berdasarkan memori. Batangnya menunjukkan memori tertinggi tiap app di tiga rute. Batasnya 2 GB, dan yang diambil framework sudah habis sebelum data kamu sendiri masuk.",
                    ],
                    title: "Memori, yang sebenarnya kamu bayar",
                },
                {
                    body: [
                        "Kecepatan dan memori bersama-sama menunjukkan berapa kerja yang kamu dapat per satuan server. Grafik ini membagi request JSON per detik dengan memori yang dipakai di rute itu. Ini satu angka yang paling dekat dengan nilai uang di hosting kecil.",
                    ],
                    title: "Kerja per MB memori",
                },
                {
                    body: [
                        "Asisten sering menyarankan beberapa framework yang itu-itu saja. Kalau asisten kamu menyarankan salah satunya, halaman head-to-head menjajarkannya dengan alternatif terdekat, lengkap dengan kesimpulan per rute.",
                    ],
                    title: "Framework yang paling sering disarankan asisten",
                },
            ],
            steps: [
                "Tiap framework ditulis sesuai saran dokumentasinya dan jalan sendirian, dibatasi 2 CPU dan 2 GB.",
                "Tiga rute yang sama dibebani dengan 1.024 koneksi, dan beban di browser diukur terpisah.",
                "Halaman ini mengurutkan kecepatan dan memori dari file hasil, lalu menyebut yang teratas di kesimpulan atas.",
            ],
        },
    },
    "web-framework-benchmark": {
        en: {
            card: {
                line: "The method, how to rerun it, how to add one",
                title: "Web framework benchmark 2026",
            },
            closing: {
                cta: "See the benchmark results",
                title: "Every result here is a file you can rerun and send back as a pull request.",
            },
            faq: [
                {
                    a: "Docker, Bun and the repo. Each framework is built from its own Dockerfile, so you don't need PHP, Go, Rust or Node installed. The load generator runs in its own container too.",
                    q: "What do I need to rerun the benchmark?",
                },
                {
                    a: "Absolute numbers will differ, since every machine is different. What should hold is the order and the size of the gaps between frameworks, because every app gets the same caps on the same host.",
                    q: "Will I get the same numbers?",
                },
                {
                    a: "Add a folder with a Dockerfile under frameworks/, add the framework to the suite list in the contract, check it with the verify command and run it. The result file and a short note about the framework go into the pull request.",
                    q: "How do I add a framework?",
                },
                {
                    a: "Yes, if it stays idiomatic. A pull request can make an app faster as long as it is written the way the framework's own docs suggest, with no hand-rolled server and no caching of answers the contract says to compute.",
                    q: "Can I make a framework's app faster?",
                },
            ],
            hero: {
                cta: "See the benchmark results",
                lede: "saitobench is an open source benchmark you can rerun on your own machine. This page explains how the results are made, shows which versions and runtimes were measured, and walks through rerunning a framework or adding a new one with a pull request.",
                title: "A web framework benchmark you can rerun",
            },
            meta: {
                description:
                    "An open web framework benchmark for 2026: the exact method, the versions measured, and the commands to rerun any framework or add a new one by pull request.",
                title: "Web framework benchmark 2026, method and rerun · Saitobench",
            },
            related: [
                "the fastest frameworks it found",
                "what the results mean for vibe coders",
                "turning the results into a first prompt",
                "the capacity of a small server",
            ],
            sections: [
                {
                    body: [
                        "Each row is one result file in the repo, with the framework version, the runtime it ran on, the date of the run and how long each route was loaded. These come straight from the file's front matter, so the table is as current as the last pull request.",
                    ],
                    title: "What was measured, and when",
                },
                {
                    body: [
                        "Clone the repo, install with Bun and run one framework. The verify command builds the image, starts it and checks every route answers exactly what the contract expects, without load. The bench command then runs the load and overwrites that framework's markdown file.",
                        "Send the changed file in a pull request. The site rebuilds from it after the merge.",
                    ],
                    title: "Rerun a framework yourself",
                },
                {
                    body: [
                        "This chart is the kind of result a rerun produces: requests per second on the SSR route, read from the committed files. After your pull request is merged, your numbers replace these.",
                    ],
                    title: "What a result looks like",
                },
            ],
            steps: [
                "Each framework app follows the contract, listening on port 8080 in production mode with in-memory data, the same three routes and a /client page.",
                "The runner caps the app at 2 CPUs and 2 GB, warms it up, loads each route at 1,024 connections and times the browser test.",
                "It writes one markdown file per framework, and this site is a static build of those files.",
            ],
        },
        id: {
            card: {
                line: "Metodenya, cara mengulang, cara menambah",
                title: "Benchmark framework web",
            },
            closing: {
                cta: "Lihat hasil benchmark",
                title: "Tiap hasil di sini adalah file yang bisa kamu jalankan ulang dan kirim balik lewat pull request.",
            },
            faq: [
                {
                    a: "Docker, Bun, dan repo-nya. Tiap framework di-build dari Dockerfile-nya sendiri, jadi kamu tidak perlu memasang PHP, Go, Rust, atau Node. Generator bebannya juga jalan di container sendiri.",
                    q: "Apa yang dibutuhkan untuk menjalankan ulang benchmark?",
                },
                {
                    a: "Angka mutlaknya akan berbeda, karena tiap mesin berbeda. Yang seharusnya sama adalah urutan dan besar selisih antar framework, karena tiap app mendapat batas yang sama di host yang sama.",
                    q: "Apakah hasilku akan sama?",
                },
                {
                    a: "Tambahkan folder berisi Dockerfile di frameworks/, masukkan framework-nya ke daftar suite di kontrak, cek dengan perintah verify, lalu jalankan. File hasil dan catatan singkat tentang framework itu masuk ke pull request.",
                    q: "Bagaimana cara menambah framework?",
                },
                {
                    a: "Boleh, asal tetap idiomatis. Pull request boleh membuat app lebih cepat selama ditulis sesuai dokumentasi framework-nya, tanpa server buatan sendiri dan tanpa meng-cache jawaban yang menurut kontrak harus dihitung.",
                    q: "Boleh bikin app sebuah framework lebih cepat?",
                },
            ],
            hero: {
                cta: "Lihat hasil benchmark",
                lede: "saitobench adalah benchmark open source yang bisa kamu jalankan ulang di mesinmu sendiri. Halaman ini menjelaskan cara hasilnya dibuat, versi dan runtime yang diukur, serta langkah menjalankan ulang sebuah framework atau menambah yang baru lewat pull request.",
                title: "Benchmark framework web yang bisa kamu ulang sendiri",
            },
            meta: {
                description:
                    "Benchmark framework web yang terbuka: metode lengkapnya, versi yang diukur, dan perintah untuk menjalankan ulang framework atau menambah yang baru lewat pull request.",
                title: "Benchmark framework web, metode dan cara mengulangnya · Saitobench",
            },
            related: [
                "framework tercepat menurut hasilnya",
                "arti hasilnya untuk vibe coder",
                "mengubah hasil jadi prompt pertama",
                "kapasitas server kecil",
            ],
            sections: [
                {
                    body: [
                        "Tiap baris adalah satu file hasil di repo, lengkap dengan versi framework, runtime yang dipakai, tanggal pengukuran, dan lama tiap rute dibebani. Semuanya diambil langsung dari front matter file, jadi tabel ini selalu sebaru pull request terakhir.",
                    ],
                    title: "Apa yang diukur, dan kapan",
                },
                {
                    body: [
                        "Clone repo-nya, install dengan Bun, lalu jalankan satu framework. Perintah verify mem-build image, menyalakannya, dan mengecek tiap rute menjawab persis seperti yang diharapkan kontrak, tanpa beban. Perintah bench lalu menjalankan beban dan menimpa file markdown framework itu.",
                        "Kirim file yang berubah lewat pull request. Situs ini di-build ulang dari file itu setelah di-merge.",
                    ],
                    title: "Jalankan ulang framework sendiri",
                },
                {
                    body: [
                        "Grafik ini contoh hasil yang dibuat dari satu kali jalan: request per detik di rute SSR, dibaca dari file yang sudah di-commit. Setelah pull request kamu di-merge, angkamu yang menggantikannya.",
                    ],
                    title: "Seperti apa hasilnya",
                },
            ],
            steps: [
                "Tiap app framework mengikuti kontrak, mendengarkan di port 8080 dalam mode produksi dengan data di memori, tiga rute yang sama, dan halaman /client.",
                "Runner membatasi app di 2 CPU dan 2 GB, memanaskannya, membebani tiap rute di 1.024 koneksi, dan mengukur tes browser.",
                "Hasilnya ditulis jadi satu file markdown per framework, dan situs ini adalah build statis dari file-file itu.",
            ],
        },
    },
};

/** The copy of one guide in one language. */
export function guideCopy(slug: string, lang: Lang): GuideCopy | undefined {
    return GUIDE_COPY[slug]?.[lang];
}

/** Every word of a guide's body, for the length and overlap checks in the tests. */
export function guideBody(copy: GuideCopy): string {
    return [
        copy.hero.lede,
        ...copy.sections.flatMap((s) => [s.title, ...s.body]),
        ...(copy.prompt ?? []),
        ...copy.steps,
        ...copy.faq.flatMap((x) => [x.q, x.a]),
        copy.closing.title,
    ].join(" ");
}
