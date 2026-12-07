// Google AdSense. The publisher id is the owner's account; ad unit ids come from the AdSense dashboard
// (Ads → By ad unit → Display ads, responsive). A slot with an empty id renders nothing in production and a
// dashed placeholder in dev, so the page layout can be checked before the units exist.

export const ADSENSE_CLIENT = "ca-pub-8609374326178095";

export const AD_SLOTS = {
    /** Between the hero and the full results. */
    afterHero: "",
    /** After the method section, before the closing band. */
    beforeFooter: "",
    /** Between the charts and the results tables. */
    inResults: "",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

export const hasAnyAdSlot = Object.values(AD_SLOTS).some(Boolean);
