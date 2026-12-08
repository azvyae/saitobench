// Compiles messages/*.json into src/lib/paraglide with the same options Vite uses, for svelte-check and tests.
import { compile } from "@inlang/paraglide-js";
import { PARAGLIDE } from "../paraglide.config.ts";

await compile(PARAGLIDE);
