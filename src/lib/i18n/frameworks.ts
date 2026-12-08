// One paragraph per framework for its head-to-head pages: what it is and how the saitobench app runs it.
// Facts only, taken from each app's Dockerfile and README in frameworks/<id>/. EN and ID ("kamu").

import type { Lang } from "#lib/site.js";

const ABOUT: Record<string, Record<Lang, string>> = {
    "laravel-go": {
        en: "Laravel for Go brings Laravel's routing, handlers and views to Go. The app follows the official github.com/laravel/go skeleton and compiles to one static binary, with Go spreading requests over two threads.",
        id: "Laravel for Go membawa routing, handler, dan view ala Laravel ke Go. App-nya mengikuti skeleton resmi github.com/laravel/go dan dikompilasi jadi satu binary statis, dengan Go membagi request ke dua thread.",
    },
    "laravel-php": {
        en: "Laravel is the PHP framework most teams reach for. Here it runs on Laravel Octane with FrankenPHP and two workers, so the app stays booted between requests instead of starting fresh for each one.",
        id: "Laravel adalah framework PHP yang paling banyak dipakai tim. Di sini ia berjalan di Laravel Octane dengan FrankenPHP dan dua worker, jadi app tetap menyala di antara request, tidak dimulai ulang tiap request.",
    },
    "laravel-rust": {
        en: "Laravel for Rust brings Laravel's structure to Rust on the Tokio runtime. The app follows the official github.com/laravel/rust skeleton and runs as one release binary with two Tokio worker threads.",
        id: "Laravel for Rust membawa struktur Laravel ke Rust di atas runtime Tokio. App-nya mengikuti skeleton resmi github.com/laravel/rust dan berjalan sebagai satu binary release dengan dua worker thread Tokio.",
    },
    nextjs: {
        en: "Next.js is the React framework from Vercel. The app uses the App Router with route handlers for the JSON routes and a server component for /ssr, built as a standalone server and run on Node.",
        id: "Next.js adalah framework React dari Vercel. App-nya memakai App Router dengan route handler untuk rute JSON dan server component untuk /ssr, di-build sebagai server standalone dan dijalankan di Node.",
    },
    "sveltekit-bun": {
        en: "SvelteKit is Svelte's full-stack framework. This build uses the official adapter-bun and runs on Bun, so it serves the same app as the Node build on a different runtime.",
        id: "SvelteKit adalah framework full-stack dari Svelte. Build ini memakai adapter-bun resmi dan berjalan di Bun, jadi app-nya sama dengan build Node tapi di runtime yang berbeda.",
    },
    "sveltekit-bun-isr": {
        en: "SvelteKit is Svelte's full-stack framework. This build runs on Bun with svelte-adapter-bun-isr, which clusters across both CPUs and caches the /ssr page with incremental static regeneration (revalidated every 60 seconds).",
        id: "SvelteKit adalah framework full-stack dari Svelte. Build ini berjalan di Bun dengan svelte-adapter-bun-isr, yang membuat cluster di kedua CPU dan menyimpan halaman /ssr dengan incremental static regeneration (diperbarui tiap 60 detik).",
    },
    "sveltekit-node": {
        en: "SvelteKit is Svelte's full-stack framework. This build uses the official adapter-node, the default way to self-host SvelteKit, and runs on Node as a single process.",
        id: "SvelteKit adalah framework full-stack dari Svelte. Build ini memakai adapter-node resmi, cara standar untuk self-host SvelteKit, dan berjalan di Node sebagai satu proses.",
    },
    "tanstack-start": {
        en: "TanStack Start is the full-stack React framework built on TanStack Router. The app uses server routes for JSON and server rendering for /ssr, bundled by Nitro and run on Node.",
        id: "TanStack Start adalah framework React full-stack yang dibangun di atas TanStack Router. App-nya memakai server route untuk JSON dan server rendering untuk /ssr, di-bundle oleh Nitro dan dijalankan di Node.",
    },
    "vite-svelte": {
        en: "Vite + Svelte is the no-framework baseline: a Hono server on Node with Svelte's server renderer for /ssr and a Vite-built Svelte page for the browser test. It shows what Svelte costs without a meta-framework around it.",
        id: "Vite + Svelte adalah pembanding tanpa meta-framework: server Hono di Node dengan server renderer Svelte untuk /ssr dan halaman Svelte hasil build Vite untuk tes browser. Ini menunjukkan biaya Svelte tanpa framework di sekelilingnya.",
    },
};

export function aboutOf(id: string, lang: Lang): string {
    return ABOUT[id]?.[lang] ?? "";
}
