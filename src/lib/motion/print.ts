// Print motion for charts and leader lines. CSS in saitobench.css does the animating; this only flips classes
// and measures. Content is complete without it: with reduced motion the root never gets .sb-motion.

import type { Attachment } from "svelte/attachments";

export function motionOk(): boolean {
    return document.documentElement.classList.contains("sb-motion");
}

/** Marks a [data-chart] as printed once a quarter of it is on screen, which starts the bar pull. */
export const printOnView: Attachment<HTMLElement> = (node) => {
    if (!("IntersectionObserver" in window)) {
        node.classList.add("is-printed");
        return;
    }
    const io = new IntersectionObserver(
        (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
                node.classList.add("is-printed");
                io.disconnect();
            }
        },
        { threshold: 0.25 },
    );
    io.observe(node);
    return () => io.disconnect();
};

/** Re-pulls each bar from its old painted length to the new one (FLIP on scaleX). */
export function flipBars(list: HTMLElement, before: Map<string, number>) {
    if (!before.size || !motionOk()) return;
    for (const bar of list.querySelectorAll<HTMLElement>(".sb-bar")) {
        const from = before.get(bar.dataset.id ?? "");
        const to = bar.getBoundingClientRect().width;
        if (!from || !to || Math.abs(from - to) < 1) continue;
        bar.animate(
            [{ transform: `scaleX(${from / to})` }, { transform: "scaleX(1)" }],
            {
                duration: 420,
                easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            },
        );
    }
}

export function barWidths(list: HTMLElement): Map<string, number> {
    return new Map(
        [...list.querySelectorAll<HTMLElement>(".sb-bar")].map((b) => [
            b.dataset.id ?? "",
            b.getBoundingClientRect().width,
        ]),
    );
}

/**
 * Leader lines: every svg.sb-leader inside the host is drawn from its data anchor to the centre of its callout.
 * Attributes: data-callout and data-anchor (selectors inside the host), data-ax / data-ay (0–1 within the anchor),
 * data-dy (px offset). Redrawn on resize, font load and any change inside the host.
 */
export const leaders: Attachment<HTMLElement> = (host) => {
    let frame = 0;
    const draw = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            for (const svg of host.querySelectorAll<SVGSVGElement>(
                ".sb-leader",
            )) {
                const callout = host.querySelector(svg.dataset.callout ?? "");
                const anchor = host.querySelector(svg.dataset.anchor ?? "");
                if (
                    !callout ||
                    !anchor ||
                    getComputedStyle(svg).display === "none"
                ) {
                    svg.replaceChildren();
                    continue;
                }
                const h = host.getBoundingClientRect();
                const c = callout.getBoundingClientRect();
                const a = anchor.getBoundingClientRect();
                const ax =
                    a.left + a.width * Number(svg.dataset.ax ?? 0.5) - h.left;
                const ay =
                    a.top +
                    a.height * Number(svg.dataset.ay ?? 0.5) +
                    Number(svg.dataset.dy ?? 0) -
                    h.top;
                const cx = c.left + c.width / 2 - h.left;
                const cy = c.top + c.height / 2 - h.top;
                svg.setAttribute("viewBox", `0 0 ${h.width} ${h.height}`);
                svg.innerHTML = `<line x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}"></line><circle cx="${ax}" cy="${ay}" r="4.5"></circle>`;
            }
        });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(host);
    const mo = new MutationObserver((records) => {
        if (records.some((r) => !(r.target instanceof SVGElement))) draw();
    });
    mo.observe(host, { attributes: true, childList: true, subtree: true });
    document.fonts?.ready.then(draw);
    draw();
    return () => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        mo.disconnect();
    };
};
