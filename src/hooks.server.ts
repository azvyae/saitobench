import type { Handle } from "@sveltejs/kit/hooks";

// One app.html for both locales: the Indonesian pages get lang="id" on <html>.
export const handle: Handle = ({ event, resolve }) =>
    resolve(event, {
        transformPageChunk: ({ html }) =>
            event.url.pathname.startsWith("/id/")
                ? html.replace('<html lang="en">', '<html lang="id">')
                : html,
    });
