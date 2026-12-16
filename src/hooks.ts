import type { Reroute } from "@sveltejs/kit/hooks";
import { deLocalizeUrl } from "#lib/paraglide/runtime.js";

// /benchmarks/ (Indonesian) and /en/benchmarks/ both render src/routes/benchmarks. Only English pages need
// rerouting; Indonesian pages and the app's own files (/_app/…, /fonts/…, /og/…) already sit at their route.
export const reroute: Reroute = ({ url }) =>
    url.pathname === "/en" || url.pathname.startsWith("/en/")
        ? deLocalizeUrl(url).pathname
        : url.pathname;
