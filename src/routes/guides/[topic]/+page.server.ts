import { error } from "@sveltejs/kit";
import { topicOf } from "#lib/results/guides";
import { loadResults } from "#lib/results/load.server";

// Prerendered from the links on the guides hub: one page per topic, per locale. The topic itself (with its
// verdict functions) is looked up again on the page; only the slug and the results travel as data.
export const load = ({ params }) => {
    if (!topicOf(params.topic)) error(404, "No such guide");
    return { results: loadResults(), slug: params.topic };
};
