// Saitobench's own privacy policy, in English and Indonesian ("kamu"). Facts only: what saitobench's pages
// actually run (static pages on Cloudflare, Web Analytics, Google AdSense, the shared language cookie, GitHub
// for contributions). The brand pages and every other azvya.dev product have their own policies.

import type { Lang } from "#lib/site";

export interface PolicySection {
    title: string;
    /** Paragraphs; an array renders as a list. */
    body: (string | string[])[];
}

export interface PolicyCopy {
    title: string;
    seoTitle: string;
    /** The short line on the page's social card. */
    cardLine: string;
    description: string;
    effective: string;
    intro: string;
    sections: PolicySection[];
}

/** The day this version took effect (ISO); also the sitemap's lastmod for the page. */
export const PRIVACY_EFFECTIVE = "2026-12-08";

export const PRIVACY: Record<Lang, PolicyCopy> = {
    en: {
        cardLine: "Cloudflare, Google AdSense and your rights",
        description:
            "What Saitobench collects, why, who processes it (Cloudflare, Google AdSense) and your rights over it.",
        effective: "In effect from",
        intro: "This policy covers saitobench's pages under azvya.dev/en/saitobench and azvya.dev/id/saitobench. Saitobench has no account, form or checkout: you read benchmark results, and that is all the pages do.",
        sections: [
            {
                body: [
                    "Saitobench is an open source project by Azvya.dev, run by one person and not a registered company. Azvya.dev decides what data these pages process and why.",
                    "Email for anything about your personal data: hi@azvya.dev.",
                ],
                title: "1. Who is responsible",
            },
            {
                body: [
                    "What the pages process:",
                    [
                        "Request data: your IP address, browser, the page you open and when. Cloudflare, which hosts azvya.dev, needs it to deliver the page and block attacks. Its logs are kept for a short time under Cloudflare's default settings and then deleted automatically.",
                        "Visit statistics: Cloudflare Web Analytics counts page views without cookies and without building a profile of anyone. Azvya.dev only sees totals, such as how many people opened a head-to-head.",
                        'Your language choice: when you pick a language in the footer, the browser stores a cookie named AZVYA_LOCALE holding "en" or "id" for 400 days, so every Azvya.dev product opens in that language. It is set only when you click, and holds nothing else.',
                        "Ads: pages that show an ad load Google AdSense. Google and its partners may set cookies or read device identifiers to show ads, limit how often you see one and measure them, and may use them to personalise ads based on your visits to this and other sites.",
                    ],
                    "Your data is never sold.",
                ],
                title: "2. What is processed",
            },
            {
                body: [
                    "Cloudflare, Inc. processes request data and visit statistics on its global network, including outside Indonesia, under its data processing terms.",
                    "Google processes ad data under its own privacy policy. How Google uses data from sites that show its ads is explained at policies.google.com/technologies/partner-sites. You can turn personalised ads off at adssettings.google.com, or for many ad companies at once at aboutads.info.",
                    "If you open an issue or a pull request, that happens on GitHub under your GitHub account and GitHub's own privacy policy.",
                ],
                title: "3. Who else processes it",
            },
            {
                body: [
                    "Under Indonesia's Personal Data Protection Law (UU PDP) you can ask to see the data Azvya.dev holds about you, correct it, delete it, or object to how it is used. You can remove cookies at any time in your browser settings.",
                    "Send the request to hi@azvya.dev. Requests to access, correct, or pause processing are answered within 3 x 24 hours of being received. Data Google holds for ads is managed through Google's own settings above.",
                ],
                title: "4. Your rights",
            },
            {
                body: [
                    "When this policy changes, the date at the top changes with it. A change that affects how your data is used is announced on this page before it takes effect.",
                ],
                title: "5. Changes",
            },
        ],
        seoTitle: "Privacy Policy · Saitobench",
        title: "Privacy Policy",
    },
    id: {
        cardLine: "Cloudflare, Google AdSense, dan hak kamu",
        description:
            "Data apa yang dikumpulkan Saitobench, untuk apa, siapa yang ikut memprosesnya (Cloudflare, Google AdSense), dan apa hak kamu.",
        effective: "Berlaku sejak",
        intro: "Kebijakan ini berlaku untuk halaman Saitobench di azvya.dev/id/saitobench dan azvya.dev/en/saitobench. Saitobench tidak punya akun, formulir, atau checkout. Kamu membaca hasil benchmark, dan cuma itu yang dikerjakan halamannya.",
        sections: [
            {
                body: [
                    "Saitobench adalah proyek open source dari Azvya.dev, dijalankan perorangan dan tidak berbentuk badan usaha. Azvya.dev yang menentukan data apa yang diproses halaman ini dan untuk apa.",
                    "Email untuk semua urusan data pribadi: hi@azvya.dev.",
                ],
                title: "1. Siapa yang bertanggung jawab",
            },
            {
                body: [
                    "Yang diproses halaman ini:",
                    [
                        "Data permintaan: alamat IP, jenis browser, halaman yang kamu buka, dan waktunya. Cloudflare, tempat azvya.dev di-hosting, butuh data ini untuk mengirim halaman dan menahan serangan. Lognya disimpan sebentar sesuai pengaturan bawaan Cloudflare lalu terhapus otomatis.",
                        "Statistik kunjungan: Cloudflare Web Analytics menghitung kunjungan tanpa cookie dan tanpa bikin profil siapa pun. Azvya.dev cuma lihat angka totalnya, misalnya berapa orang yang membuka sebuah head-to-head.",
                        'Pilihan bahasa: waktu kamu memilih bahasa di footer, browser menyimpan cookie bernama AZVYA_LOCALE berisi "id" atau "en" selama 400 hari, supaya semua produk Azvya.dev terbuka dalam bahasa itu. Cookie ini cuma dibuat waktu kamu klik, dan tidak berisi apa pun selain itu.',
                        "Iklan: halaman yang menampilkan iklan memuat Google AdSense. Google dan partnernya bisa memasang cookie atau membaca pengenal perangkat untuk menampilkan iklan, membatasi seberapa sering iklan yang sama muncul, dan mengukurnya, termasuk untuk menyesuaikan iklan dengan kunjungan kamu ke situs ini dan situs lain.",
                    ],
                    "Data kamu tidak pernah dijual.",
                ],
                title: "2. Data yang diproses",
            },
            {
                body: [
                    "Cloudflare, Inc. memproses data permintaan dan statistik kunjungan di jaringan globalnya, termasuk di luar Indonesia, dengan perjanjian pemrosesan data.",
                    "Google memproses data iklan sesuai kebijakan privasinya sendiri. Cara Google memakai data dari situs yang menampilkan iklannya dijelaskan di policies.google.com/technologies/partner-sites. Iklan yang dipersonalisasi bisa kamu matikan di adssettings.google.com, atau untuk banyak perusahaan iklan sekaligus di aboutads.info.",
                    "Kalau kamu membuka issue atau pull request, itu terjadi di GitHub dengan akun GitHub kamu dan kebijakan privasi GitHub sendiri.",
                ],
                title: "3. Siapa lagi yang ikut memproses",
            },
            {
                body: [
                    "Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP), kamu berhak minta melihat data kamu yang dipegang Azvya.dev, memperbaikinya, menghapusnya, atau menolak cara data itu dipakai. Cookie bisa kamu hapus kapan saja dari pengaturan browser.",
                    "Kirim permintaan ke hi@azvya.dev. Permintaan akses, perbaikan, serta penundaan atau pembatasan pemrosesan dijawab paling lambat 3 x 24 jam sejak diterima. Data iklan yang dipegang Google diatur lewat pengaturan Google di atas.",
                ],
                title: "4. Hak kamu",
            },
            {
                body: [
                    "Kalau kebijakan ini berubah, tanggal di atas ikut berubah. Perubahan yang memengaruhi cara data kamu dipakai diumumkan di halaman ini sebelum berlaku.",
                ],
                title: "5. Perubahan",
            },
        ],
        seoTitle: "Kebijakan Privasi · Saitobench",
        title: "Kebijakan Privasi",
    },
};
