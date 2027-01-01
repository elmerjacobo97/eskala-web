import { cn } from "@/shared/lib/cn";
import { toPixelPaths, type PixelRows } from "@/shared/lib/pixel-paths";

export type { PixelRows };

const FILLS: Record<string, string> = {
	a: "fill-rule",
	d: "fill-surface-raised",
	s: "fill-surface",
	b: "fill-text-dim",
	c: "fill-text",
	w: "fill-print",
	o: "fill-accent-fill",
	r: "fill-text-dim pixel-rain",
	e: "fill-hill-shade",
	g: "fill-hill",
	h: "fill-hill-light",
	t: "fill-hill-tree",
};
/** Decorative: the text next to it carries the meaning. */
export function PixelScene({
	rows,
	start = 0,
	columns = rows[0].length,
	className,
}: {
	rows: PixelRows;
	/** First column of the frame and its width. Pixels outside it spill out of the drawing. */
	start?: number;
	columns?: number;
	className?: string;
}) {
	return (
		<svg
			aria-hidden
			viewBox={`${start} 0 ${columns} ${rows.length}`}
			shapeRendering="crispEdges"
			className={cn("block h-auto w-full overflow-visible", className)}
		>
			{[...toPixelPaths(rows)].map(([pixel, path]) => (
				<path key={pixel} d={path} className={FILLS[pixel]} />
			))}
		</svg>
	);
}
