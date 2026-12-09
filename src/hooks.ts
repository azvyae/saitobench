import type { Reroute } from "@sveltejs/kit/hooks";
import { deLocalizeUrl } from "#lib/paraglide/runtime.js";

// /saitobench/benchmarks/ (Indonesian) and /en/saitobench/benchmarks/ both render src/routes/saitobench/benchmarks.
// Only English pages need rerouting; Indonesian pages and the app's own files (/saitobench/_app/…) already sit
// at their route.
export const reroute: Reroute = ({ url }) =>
    url.pathname.startsWith("/en/")
        ? deLocalizeUrl(url).pathname
        : url.pathname;
