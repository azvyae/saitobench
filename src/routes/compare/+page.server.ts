import { loadResults } from "#lib/results/load.server.js";

export const load = () => ({ results: loadResults() });
