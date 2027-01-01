import {
	CHEERING,
	createHill,
	drawClimbers,
	drawHiker,
	isDithered,
	plantFlag,
	type Hill,
	type HillFrame,
} from "@/shared/lib/la-botica";
import { EMPTY_PIXEL, type PixelRows } from "@/shared/lib/pixel-paths";

const COLUMNS = 130;
const ROWS = 42;
const SCALE = 0.3;
const STRETCH = 0.6;
/** Where the ridge crosses the middle of every scene. */
const RIDGE_ROW = 24;
const SIDE_FADE = 16;
const BOTTOM_FADE = 16;

/** Frames the stretch of the hill around a point of the photo. */
function frameAt(photoX: number): HillFrame {
	const frame: HillFrame = {
		columns: COLUMNS,
		rows: ROWS,
		summitColumn: Math.round(COLUMNS / 2 + (1190 - photoX) * SCALE),
		summitRow: 0,
		scale: SCALE,
		stretch: STRETCH,
	};
	const summitRow = RIDGE_ROW - createHill(frame).ridgeRow(COLUMNS / 2);
	return { ...frame, summitRow };
}

/** Dissolves the ground into the page, so the drawing needs no frame. */
function fadeEdges(hill: Hill) {
	for (let column = 0; column < COLUMNS; column++) {
		const side = Math.min(column, COLUMNS - 1 - column) / SIDE_FADE;
		for (let row = 0; row < ROWS; row++) {
			const bottom = (ROWS - 1 - row) / BOTTOM_FADE;
			if (!isDithered(column, row, Math.min(side, bottom))) {
				hill.paint(column, row, EMPTY_PIXEL);
			}
		}
	}
}

/** Drops the empty rows on top, so flat scenes do not open a gap in the text. */
function trimSky(rows: PixelRows): PixelRows {
	return rows.slice(rows.findIndex((row) => /[^.]/.test(row)));
}

function drawChapter(
	photoX: number,
	drawFigures: (hill: Hill, frame: HillFrame) => void,
): PixelRows {
	const frame = frameAt(photoX);
	const hill = createHill(frame);
	fadeEdges(hill);
	drawFigures(hill, frame);
	return trimSky(hill.toRows());
}

/**
 * The story as a climb of La Botica, one scene per section id: each chapter
 * stands higher, the year without a job is the flat shoulder, and the last one
 * goes back down to walk with someone who starts.
 */
export const storyScenes: Record<string, PixelRows> = {
	before: drawChapter(-150, (hill) => drawHiker(hill, -190)),
	learning: drawChapter(330, (hill) => drawHiker(hill, 330)),
	"job-search": drawChapter(770, (hill) => drawHiker(hill, 740)),
	"first-job": drawChapter(985, (hill) => drawHiker(hill, 1000)),
	today: drawChapter(1190, (hill, frame) => {
		plantFlag(hill, frame);
		const column = frame.summitColumn - 9;
		hill.stand(CHEERING, column, hill.ridgeRow(column + 2));
	}),
	"starting-out": drawChapter(-60, (hill) => drawClimbers(hill, [-170, -50])),
};
