import {
	CHEERING,
	createHill,
	isDithered,
	plantFlag,
	STANDING,
	type HillFrame,
} from "@/shared/lib/la-botica";
import { EMPTY_PIXEL } from "@/shared/lib/pixel-paths";

const FRAME: HillFrame = {
	columns: 240,
	rows: 62,
	summitColumn: 198,
	summitRow: 14,
	scale: 0.1,
	stretch: 0.75,
};

/** Rows where the hill dissolves into the section below. */
const FADE = { start: 30, end: 58 };

function drawSummit() {
	const hill = createHill(FRAME);
	for (let column = 0; column < FRAME.columns; column++) {
		const ridge = hill.ridgeRow(column);
		for (let row = FADE.start; row < FRAME.rows; row++) {
			if (row === ridge || hill.pixelAt(column, row) === EMPTY_PIXEL) continue;
			const progress = (row - FADE.start) / (FADE.end - FADE.start);
			if (isDithered(column + 2, row + 1, progress)) hill.paint(column, row, "s");
		}
	}
	plantFlag(hill, FRAME);
	for (const [figure, distance] of [[STANDING, 19], [CHEERING, 9]] as const) {
		const column = FRAME.summitColumn - distance;
		hill.stand(figure, column, hill.ridgeRow(column + 2));
	}
	return hill.toRows();
}

/** The end of the climb that the hero starts: both people at the flag. `s` joins the section below. */
export const summitScene = drawSummit();
