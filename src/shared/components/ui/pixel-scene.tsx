import { cn } from "@/shared/lib/cn";

/** A drawing, one character per pixel. See `FILLS` for the characters. */
export type PixelRows = readonly string[];

const FILLS: Record<string, string> = {
	a: "fill-rule",
	d: "fill-surface-raised",
	s: "fill-surface",
	b: "fill-text-dim",
	c: "fill-text",
	w: "fill-print",
	o: "fill-accent-fill",
	r: "fill-text-dim pixel-rain",
};
const EMPTY = ".";

/** One path per color, joining equal neighbours in a row, so a scene stays light. */
function toPaths(rows: PixelRows): Map<string, string> {
	const paths = new Map<string, string>();
	rows.forEach((row, y) => {
		for (const match of row.matchAll(/(.)\1*/g)) {
			const [run, pixel] = match;
			if (pixel === EMPTY) continue;
			paths.set(
				pixel,
				`${paths.get(pixel) ?? ""}M${match.index} ${y}h${run.length}v1h-${run.length}z`,
			);
		}
	});
	return paths;
}

/** Decorative: the text next to it carries the meaning. */
export function PixelScene({
	rows,
	columns = rows[0].length,
	className,
}: {
	rows: PixelRows;
	/** Width of the frame. Pixels past it spill out to the right of the drawing. */
	columns?: number;
	className?: string;
}) {
	return (
		<svg
			aria-hidden
			viewBox={`0 0 ${columns} ${rows.length}`}
			shapeRendering="crispEdges"
			className={cn("block h-auto w-full overflow-visible", className)}
		>
			{[...toPaths(rows)].map(([pixel, path]) => (
				<path key={pixel} d={path} className={FILLS[pixel]} />
			))}
		</svg>
	);
}
