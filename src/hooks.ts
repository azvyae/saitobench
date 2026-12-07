import type { Reroute } from "@sveltejs/kit/hooks";
import { deLocalizeUrl, locales } from "#lib/paraglide/runtime.js";

// /en/saitobench/benchmarks/ and /id/saitobench/benchmarks/ both render src/routes/saitobench/benchmarks.
// Only localized pages are rerouted; the app's own files (/saitobench/_app/…) pass through untouched.
export const reroute: Reroute = ({ url }) => {
    const localized = locales.some((l) => url.pathname.startsWith(`/${l}/`));
    return localized ? deLocalizeUrl(url).pathname : url.pathname;
};
