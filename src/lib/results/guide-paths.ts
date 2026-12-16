// Where the guides live, kept apart from #lib/results/guides so scripts that run outside Vite (the sitemap after
// the build) can list them without loading Paraglide's messages.

export const GUIDES_PATH = "/guides/";

/** Where a guide lives inside Saitobench: /guides/<slug>/, under /en in English. One slug for both languages. */
export const guidePath = (slug: string) => `${GUIDES_PATH}${slug}/`;

/** Every guide's slug, in hub order; tests/unit/guides.test.ts keeps it equal to the topics' slugs. */
export const GUIDE_SLUGS = [
    "tech-stack-for-vibe-coding",
    "fastest-web-framework",
    "framework-for-saas",
    "bun-vs-node",
    "small-server-capacity",
    "laravel-vs-node",
    "framework-for-web-apps",
    "fastest-frontend-framework",
    "web-framework-benchmark",
    "coding-assistant-stack-prompt",
] as const;
