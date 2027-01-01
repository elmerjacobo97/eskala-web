/** A drawing, one character per pixel. `PixelScene` lists the characters. */
export type PixelRows = readonly string[];

export const EMPTY_PIXEL = ".";

/**
 * One path per color, joining equal neighbours in a row. Moves are relative, so
 * dithered areas repeat the same text and compress well.
 */
export function toPixelPaths(rows: PixelRows): Map<string, string> {
	const paths = new Map<string, { path: string; x: number; y: number }>();
	rows.forEach((row, y) => {
		for (const match of row.matchAll(/(.)\1*/g)) {
			const [run, pixel] = match;
			if (pixel === EMPTY_PIXEL) continue;
			const last = paths.get(pixel) ?? { path: "", x: 0, y: 0 };
			const x = match.index;
			paths.set(pixel, {
				path: `${last.path}m${x - last.x} ${y - last.y}h${run.length}v1h-${run.length}z`,
				x,
				y,
			});
		}
	});
	return new Map([...paths].map(([pixel, { path }]) => [pixel, path]));
}
