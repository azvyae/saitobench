import type { Handle } from "@sveltejs/kit/hooks";
import { BASE } from "#lib/site.js";

// One app.html for both locales: the Indonesian pages get lang="id" on <html>.
export const handle: Handle = ({ event, resolve }) =>
    resolve(event, {
        transformPageChunk: ({ html }) =>
            event.url.pathname.startsWith(`${BASE}/id/`)
                ? html.replace('<html lang="en">', '<html lang="id">')
                : html,
    });
