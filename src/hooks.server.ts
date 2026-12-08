import type { Handle } from "@sveltejs/kit/hooks";
import { deferHydration } from "azvya-network/hydrate";
import { paraglideMiddleware } from "#lib/paraglide/server.js";

// Resolves the locale from the address for every page (also while prerendering), sets <html lang>, and starts
// the app after the first paint (azvya-network/hydrate): only the stylesheet and fonts load before it.
export const handle: Handle = ({ event, resolve }) =>
    paraglideMiddleware(event.request, ({ request, locale }) =>
        resolve(
            { ...event, request },
            {
                preload: ({ type }) => type === "css" || type === "font",
                transformPageChunk: ({ done, html }) => {
                    const page = html.replace(
                        '<html lang="en">',
                        `<html lang="${locale}">`,
                    );
                    return done ? deferHydration(page) : page;
                },
            },
        ),
    );
