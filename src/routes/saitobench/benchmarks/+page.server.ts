import { loadResults } from "#lib/results/load.server";

export const load = () => ({ results: loadResults() });
