import type { Handle } from "@sveltejs/kit/hooks";
import { paraglideMiddleware } from "#lib/paraglide/server.js";

// Resolves the locale from the address for every page (also while prerendering) and sets <html lang>.
export const handle: Handle = ({ event, resolve }) =>
    paraglideMiddleware(event.request, ({ request, locale }) =>
        resolve(
            { ...event, request },
            {
                transformPageChunk: ({ html }) =>
                    html.replace('<html lang="en">', `<html lang="${locale}">`),
            },
        ),
    );
