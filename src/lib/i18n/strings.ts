// UI copy shared by the navbar, footer and benchmark pages, in English and Bahasa Indonesia ("kamu").
// The strings live in messages/en.json and messages/id.json and compile through Paraglide. The home page's
// longer copy lives in home.ts. Framework names, routes and units stay as they are.

import { m } from "#lib/paraglide/messages.js";
import type { Lang } from "#lib/site.js";

export type { Lang } from "#lib/site.js";

type Dotted<S extends string> = S extends `${infer A}_${infer B}`
    ? `${A}.${Dotted<B>}`
    : S;

/** UI string keys, written with dots ("compare.title") for the message compare_title. */
export type StringKey = Dotted<Extract<keyof typeof m, string>>;

/** A UI string in the given language. */
export function t(lang: Lang, key: StringKey): string {
    const name = key.replaceAll(".", "_") as keyof typeof m;
    return (m[name] as (p: object, o: { locale: Lang }) => string)(
        {},
        { locale: lang },
    );
}
