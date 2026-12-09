// GSAP motion for the home page, in the Azvya.dev design system's stepped print motion: ink wipes in left to right
// (the squeegee pull), stamps and dots land in hard steps, requests travel the leader line from oha to the app.
// Everything is visible without it: GSAP only animates from a hidden state when motion is allowed.

export async function homeMotion(root: HTMLElement): Promise<() => void> {
    if (!document.documentElement.classList.contains("sb-motion"))
        return () => {};
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
    ]);
    gsap.registerPlugin(ScrollTrigger);

    const pull = "steps(5)"; // the design system's stepped print motion, 12fps
    const ctx = gsap.context(() => {
        // Section heads and plates: wipe in from the left as they enter.
        for (const el of root.querySelectorAll<HTMLElement>("[data-wipe]")) {
            gsap.from(el, {
                clipPath: "inset(0 100% 0 0)",
                duration: 0.62,
                ease: pull,
                scrollTrigger: { start: "top 85%", trigger: el },
            });
        }

        // Grouped items: staggered pull, 45ms apart.
        for (const group of root.querySelectorAll<HTMLElement>(
            "[data-stagger]",
        )) {
            gsap.from(group.children, {
                autoAlpha: 0,
                duration: 0.62,
                ease: pull,
                scrollTrigger: { start: "top 85%", trigger: group },
                stagger: 0.045,
                x: -24,
            });
        }

        // Stamps and bursts land in three hard frames.
        for (const el of root.querySelectorAll<HTMLElement>("[data-stamp]")) {
            gsap.from(el, {
                autoAlpha: 0,
                duration: 0.24,
                ease: "steps(3)",
                rotate: -12,
                scale: 1.6,
                scrollTrigger: { start: "top 85%", trigger: el },
            });
        }

        // Percentile dots: printed row by row, then the marked ones pop.
        const dots = root.querySelector<HTMLElement>("[data-dots]");
        if (dots) {
            const tl = gsap.timeline({
                scrollTrigger: { start: "top 80%", trigger: dots },
            });
            tl.from(dots.querySelectorAll(".dots__dot"), {
                autoAlpha: 0,
                duration: 0.01,
                stagger: { amount: 0.9, from: "start", grid: "auto" },
            });
            tl.from(dots.querySelectorAll(".dots__mark"), {
                autoAlpha: 0,
                duration: 0.24,
                ease: "steps(3)",
                scale: 1.8,
                stagger: 0.12,
            });
        }

        // Concurrency bars: each pulls to its share of 1024.
        for (const bar of root.querySelectorAll<HTMLElement>(
            "[data-load-bar]",
        )) {
            gsap.from(bar, {
                duration: 0.62,
                ease: pull,
                scaleX: 0,
                scrollTrigger: { start: "top 90%", trigger: bar },
                transformOrigin: "left center",
            });
        }

        // Requests from oha to the app, at 12 frames a second like the rest of the print motion.
        // Only on the wide layout, where the lane runs left to right.
        const lane = root.querySelector<HTMLElement>("[data-lane]");
        if (lane && matchMedia("(min-width: 56.01rem)").matches) {
            const packets = lane.querySelectorAll<HTMLElement>(".lane__packet");
            gsap.fromTo(
                packets,
                { left: "0%" },
                {
                    duration: 1.6,
                    ease: "steps(19)",
                    left: "100%",
                    repeat: -1,
                    stagger: { each: 0.4, repeat: -1 },
                },
            );
        }
    }, root);

    return () => ctx.revert();
}
