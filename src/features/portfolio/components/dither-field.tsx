import type { CSSProperties } from "react";

import { toneColor, type DitherPattern, type ProjectTone } from "../data/projects";
import { cn } from "@/shared/lib/cn";

const COLUMNS = 96;
const ROWS = 60;

/** Ordered dithering: a pixel is drawn when its density beats its threshold. */
const BAYER = [
	[0, 8, 2, 10],
	[12, 4, 14, 6],
	[3, 11, 1, 9],
	[15, 7, 13, 5],
];

/** Density from 0 to 1 of each drawing. Every one names what the product is about. */
const PATTERNS: Record<DitherPattern, (x: number, y: number) => number> = {
	/** Savings that climb. */
	steps: (x, y) => {
		const depth = y - (ROWS - 7 - Math.floor(x / 6) * 9);
		if (depth < 0) return 0.08;
		return depth < 2 ? 1 : Math.max(0.25, 0.8 - depth / 40);
	},
	/** The rings of a disk. */
	disk: (x, y) => {
		const radius = Math.hypot(x, y - ROWS);
		return Math.floor(radius / 7) % 2 === 0 ? 0.85 : 0.18;
	},
	/** The columns of a board, with cards of different heights. */
	board: (x, y) => {
		const column = Math.floor(x / 16);
		const card = 9 + ((column * 5) % 7);
		const isGap = x % 16 < 2 || (y + column * 4) % card < 2;
		return isGap ? 0 : 0.35 + ((column + Math.floor((y + column * 4) / card)) % 3) * 0.25;
	},
	/** Lines of text with ragged ends. */
	lines: (x, y) => {
		const line = Math.floor(y / 4);
		const end = COLUMNS * (0.55 + ((line * 37) % 45) / 100);
		return y % 4 < 2 && x < end ? 0.9 : 0;
	},
	/** A plan whose blocks fill in one by one. */
	blocks: (x, y) => {
		if (x % 10 < 1 || y % 10 < 1) return 0;
		const order = Math.floor(x / 10) + (5 - Math.floor(y / 10));
		return [0.2, 0.55, 0.95][order % 3];
	},
	/** An arcade. */
	arches: (x, y) => {
		const across = (x % 24) - 11.5;
		const down = (y % 30) - 14;
		const radius = down < 0 ? Math.hypot(across, down) : Math.abs(across);
		return Math.floor(radius / 3) % 2 === 1 ? 0.9 : 0.12;
	},
};

/** The pixels dissolve towards the top, where the copy sits. */
const fade = (y: number) => Math.min(1, 0.12 + y / (ROWS * 0.7));

const paths = new Map<DitherPattern, string>();

function ditherPath(pattern: DitherPattern) {
	const known = paths.get(pattern);
	if (known !== undefined) return known;

	let path = "";
	for (let y = 0; y < ROWS; y++) {
		let start = -1;
		for (let x = 0; x <= COLUMNS; x++) {
			const density = x < COLUMNS ? PATTERNS[pattern](x, y) * fade(y) : 0;
			const isOn = density > (BAYER[y % 4][x % 4] + 0.5) / 16;
			if (isOn && start < 0) start = x;
			if (!isOn && start >= 0) {
				path += `M${start} ${y}h${x - start}v1H${start}`;
				start = -1;
			}
		}
	}
	paths.set(pattern, path);
	return path;
}

/** Decorative pixel texture in the color of a project. It fills its positioned parent. */
export function DitherField({
	pattern,
	tone,
	className,
}: {
	pattern: DitherPattern;
	tone: ProjectTone;
	className?: string;
}) {
	return (
		<svg
			aria-hidden
			viewBox={`0 0 ${COLUMNS} ${ROWS}`}
			preserveAspectRatio="xMinYMax slice"
			shapeRendering="crispEdges"
			style={{ "--tone": toneColor(tone) } as CSSProperties}
			className={cn("absolute inset-0 size-full fill-(--tone)", className)}
		>
			<path d={ditherPath(pattern)} />
		</svg>
	);
}
