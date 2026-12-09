<script lang="ts">
import { logoSvg } from "./logo-paths";

/**
 * Saitobench's mark: "dot", the red balloon, "dev", and SAITOBENCH under it, the same family as Dot Dev Studio's
 * (outlined SVG, never live type). Ink follows `currentColor`, the balloon stays brand red. Size it with the height
 * of its box.
 */
let {
    class: className = "",
    label = "Saitobench",
}: { class?: string; label?: string } = $props();

const svg = $derived(
    logoSvg("currentColor", `role="img" aria-label="${label}"`),
);
</script>

<span class={["sbw", className]}>{@html svg}</span>

<style>
/* Zero specificity, so the header and footer set the height. */
:where(.sbw) {
    display: block;
    width: auto;
    height: 1em;
    line-height: 0;
}
.sbw :global(svg) {
    height: 100%;
    width: auto;
}
</style>
