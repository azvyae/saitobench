<script lang="ts">
import { LOGO } from "./logo-paths";

/**
 * The Saitobench wordmark (outlined SVG, never live type): ink follows `currentColor`, the balloon stays brand red.
 * Size it with the height of its box.
 */
let {
    class: className = "",
    label = "Saitobench",
}: { class?: string; label?: string } = $props();
</script>

<svg
    aria-label={label}
    class={["sbw", className]}
    role="img"
    viewBox={LOGO.viewBox}
    xmlns="http://www.w3.org/2000/svg"
>
    <path d={LOGO.ink} fill="currentColor" />
    <circle
        cx={LOGO.balloon.cx}
        cy={LOGO.balloon.cy}
        fill="#cf3427"
        r={LOGO.balloon.r}
    />
    <ellipse
        cx={LOGO.shine.cx}
        cy={LOGO.shine.cy}
        fill="#f3c9c2"
        rx={LOGO.shine.rx}
        ry={LOGO.shine.ry}
        transform="rotate(-40 {LOGO.shine.cx} {LOGO.shine.cy})"
    />
</svg>

<style>
/* Zero specificity, so the header and footer set the height. */
:where(.sbw) {
    display: block;
    width: auto;
    height: 1em;
}
</style>
