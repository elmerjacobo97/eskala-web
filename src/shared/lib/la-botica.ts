import { EMPTY_PIXEL, type PixelRows } from "./pixel-paths";

/**
 * Cerro La Botica, the hill of the author's home town and the mountain of the
 * brand. The corners are [x, y] in pixels of the author's own photo: a shoulder
 * on the left, then the round summit.
 */
const SILHOUETTE = [
	[-1100, 1310], [-700, 1120], [-300, 930], [0, 800], [100, 750], [260, 722], [350, 678],
	[450, 645], [500, 625], [560, 598], [640, 590], [800, 588], [900, 588],
	[940, 566], [1000, 540], [1080, 520], [1140, 511], [1250, 518], [1320, 545],
	[1400, 590], [1480, 650], [1550, 682], [1700, 712], [2000, 800], [2600, 960],
] as const;
const SUMMIT = { x: 1190, y: 511 };
/** Trees that break the skyline at both ends, as in the photo. */
const SKYLINE_TREES = [20, 110, 190, 1640, 1730, 1790, 1870, 1960];
const FOREST_EDGE = 1180;
const TREE_HEIGHT = 9;

const PIXEL = { ridge: "c", shade: "e", slope: "g", light: "h", tree: "t" } as const;

export const HIKER: PixelRows = [
	"...cc...",
	"...cc...",
	".bccc...",
	"bbccccc.",
	"bbccc..c",
	"bbccc...",
	"..ccc...",
	"..c.cc..",
	"..cc..c.",
	".c...cc.",
];

export const STANDING: PixelRows = [
	"..cc..",
	"..cc..",
	"bccc..",
	"bcccc.",
	"bccc.c",
	"bccc..",
	".ccc..",
	".c.c..",
	".c.c..",
	"cc.cc.",
];

export const CHEERING: PixelRows = [
	"c....c",
	"c.cc.c",
	"c.cc.c",
	".cccc.",
	"..ccb.",
	"..ccb.",
	"..ccb.",
	"..ccc.",
	"..c.c.",
	"..c.c.",
	".cc.cc",
];

/** The staff is its first column. */
export const FLAG: PixelRows = [
	"coooooo...",
	"coooooooo.",
	"cooooooooo",
	"coooooooo.",
	"coooooo...",
	...Array<string>(6).fill("c........."),
];

type Corner = readonly [x: number, y: number];

export function heightAt(corners: readonly Corner[], x: number): number {
	const end = corners.findIndex(([cornerX]) => cornerX >= x);
	if (end === 0) return corners[0][1];
	if (end === -1) return corners[corners.length - 1][1];
	const [startX, startY] = corners[end - 1];
	const [endX, endY] = corners[end];
	return startY + ((x - startX) / (endX - startX)) * (endY - startY);
}

const BAYER = [
	[0, 8, 2, 10],
	[12, 4, 14, 6],
	[3, 11, 1, 9],
	[15, 7, 13, 5],
];

/** Ordered dithering: `level` goes from 0 (never) to 1 (always). */
export function isDithered(column: number, row: number, level: number): boolean {
	return level * 16 > BAYER[row % 4][column % 4] + 0.5;
}

export type HillFrame = {
	columns: number;
	rows: number;
	/** Where the summit stands in the drawing. */
	summitColumn: number;
	summitRow: number;
	/** Pixels of the drawing per pixel of the photo. */
	scale: number;
	/** Exaggerates the height so the hill keeps its character at this size. */
	stretch: number;
};

export function createHill(frame: HillFrame) {
	const { columns, rows, summitColumn, summitRow, scale, stretch } = frame;
	const grid = Array.from({ length: rows }, () =>
		Array<string>(columns).fill(EMPTY_PIXEL),
	);

	const paint = (column: number, row: number, pixel: string) => {
		if (grid[row]?.[column] !== undefined) grid[row][column] = pixel;
	};
	const columnOf = (photoX: number) =>
		Math.round(summitColumn + (photoX - SUMMIT.x) * scale);
	const ridgeRow = (column: number) => {
		const photoX = SUMMIT.x + (column - summitColumn) / scale;
		return Math.round(
			summitRow + (heightAt(SILHOUETTE, photoX) - SUMMIT.y) * scale * stretch,
		);
	};

	function drawSlope(column: number) {
		const ridge = ridgeRow(column);
		const isSunny = column <= summitColumn;
		for (let row = ridge; row < rows; row++) {
			const depth = (row - ridge) / (rows * 0.75);
			const light = isSunny
				? 0.95 - depth * 1.1
				: 0.5 - depth * 0.7 - (column - summitColumn) / 280;
			const gully = Math.sin(column * 0.33 + row * 0.21) * 0.16;
			if (!isDithered(column, row, light + gully)) paint(column, row, PIXEL.shade);
			else if (isDithered(column + 1, row + 2, light - 0.62)) paint(column, row, PIXEL.light);
			else paint(column, row, PIXEL.slope);
		}
		paint(column, ridge, column <= summitColumn + 2 ? PIXEL.ridge : PIXEL.light);
	}

	function drawTree(column: number, base: number) {
		for (let row = 0; row < TREE_HEIGHT; row++) {
			const reach = row < 2 ? 0 : row < 5 ? 1 : 2;
			for (let offset = -reach; offset <= reach; offset++) {
				const isLit = offset < 0 && (row + offset) % 2 === 0;
				paint(column + offset, base - TREE_HEIGHT + row, isLit ? PIXEL.light : PIXEL.tree);
			}
		}
	}

	/** Eucalyptus below the summit on the right, jittered so the rows do not show. */
	function drawForest() {
		const edge = columnOf(FOREST_EDGE);
		for (let line = 0; line * 7 < rows; line++) {
			const start = edge + (((line * 29) % 7) * 20 - line * 50) * scale;
			for (let column = edge - 40; column < columns + 4; column += 5) {
				const trunk = column + ((Math.abs(column) * 7 + line * 13) % 5) - 2;
				if (trunk < start) continue;
				drawTree(trunk, ridgeRow(trunk) + 17 + line * 7 + ((Math.abs(column) * 3) % 4));
			}
		}
	}

	for (let column = 0; column < columns; column++) drawSlope(column);
	for (const photoX of SKYLINE_TREES) {
		const column = columnOf(photoX);
		drawTree(column, ridgeRow(column) + 4);
	}
	drawForest();

	return {
		paint,
		columnOf,
		ridgeRow,
		pixelAt: (column: number, row: number) => grid[row][column],
		/** Draws a figure standing on `groundRow`. */
		stand(figure: PixelRows, column: number, groundRow: number) {
			figure.forEach((line, row) => {
				[...line].forEach((pixel, offset) => {
					if (pixel === EMPTY_PIXEL) return;
					paint(column + offset, groundRow - figure.length + row, pixel);
				});
			});
		},
		toRows: (): PixelRows => grid.map((row) => row.join("")),
	};
}

export type Hill = ReturnType<typeof createHill>;

export function plantFlag(hill: Hill, { summitColumn }: HillFrame) {
	hill.stand(FLAG, summitColumn, hill.ridgeRow(summitColumn));
}

/** Draws a walker with their feet on the ridge, at a point of the photo. */
export function drawHiker(hill: Hill, photoX: number) {
	const column = hill.columnOf(photoX);
	const ground = hill.ridgeRow(column + 3) + 1;
	hill.stand(HIKER, column, ground);
	return { column, ground };
}

/** Two people roped together. By default they cross the shoulder, on their way up to the flag. */
export function drawClimbers(hill: Hill, [secondX, leaderX] = [650, 945]) {
	const second = drawHiker(hill, secondX);
	const leader = drawHiker(hill, leaderX);

	const start = { column: second.column + 8, row: second.ground - 6 };
	const end = { column: leader.column - 1, row: leader.ground - 4 };
	for (let column = start.column; column <= end.column; column++) {
		const progress = (column - start.column) / (end.column - start.column);
		const sag = Math.sin(progress * Math.PI) * 2;
		hill.paint(column, Math.round(start.row + (end.row - start.row) * progress + sag), "b");
	}
}
