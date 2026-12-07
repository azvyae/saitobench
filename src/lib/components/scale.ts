/** Rounds a chart maximum up to 1, 2, 5 or 10 times a power of ten. */
export function niceMax(v: number): number {
    if (!(v > 0)) return 1;
    const pow = 10 ** Math.floor(Math.log10(v));
    const n = v / pow;
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return step * pow;
}

export function ticks(max: number, n = 4): number[] {
    return Array.from({ length: n + 1 }, (_, i) => (max / n) * i);
}
