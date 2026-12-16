import { error } from "@sveltejs/kit";
import { frameworkOf } from "#lib/bench/contract";
import { headToHead, pairOf, pairsOf } from "#lib/results/headtohead";
import { loadResults } from "#lib/results/load.server";

// Prerendered from the links on the benchmarks page: one page per pair of measured frameworks, per locale.
export const load = ({ params }) => {
    const results = loadResults();
    const pair = pairOf(params.pair);
    const ra = pair && results.find((r) => r.meta.framework === pair[0].id);
    const rb = pair && results.find((r) => r.meta.framework === pair[1].id);
    if (!pair || !ra || !rb) error(404, "No such head-to-head");

    const measured = results.flatMap(
        (r) => frameworkOf(r.meta.framework) ?? [],
    );
    const related = pairsOf(measured)
        .filter(([x, y]) => x !== y && [x, y].some((f) => pair.includes(f)))
        .filter(([x, y]) => !(x === pair[0] && y === pair[1]))
        .map(([x, y]) => ({ a: x, b: y }));

    return {
        h2h: headToHead(pair[0], pair[1], ra, rb),
        metaA: ra.meta,
        metaB: rb.meta,
        related,
    };
};
