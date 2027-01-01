import {
	createHill,
	drawClimbers,
	heightAt,
	plantFlag,
	type HillFrame,
} from "@/shared/lib/la-botica";
import { EMPTY_PIXEL } from "@/shared/lib/pixel-paths";

/** The frame the layout reserves. The hill spills past it on both sides, to the screen edge. */
export const CLIMB_FRAME = { start: 48, columns: 112 };

const FRAME: HillFrame = {
	columns: 368,
	rows: 58,
	summitColumn: 130,
	summitRow: 12,
	scale: 0.07,
	stretch: 1.35,
};

/** Skyline of the range behind the hill, as [column, row] corners. It outlasts the widest side margin. */
const RANGE_SKYLINE = [
	[30, 58], [50, 41], [55, 41], [66, 31], [70, 31], [84, 44], [150, 38],
	[168, 25], [172, 25], [184, 36], [189, 36], [204, 24], [208, 24],
	[226, 41], [231, 41], [246, 28], [250, 28], [266, 43], [271, 43],
	[284, 33], [288, 33], [300, 43], [368, 43],
] as const;

function drawClimb() {
	const hill = createHill(FRAME);
	for (let column = RANGE_SKYLINE[0][0]; column < FRAME.columns; column++) {
		for (let row = Math.round(heightAt(RANGE_SKYLINE, column)); row < FRAME.rows; row++) {
			if (hill.pixelAt(column, row) === EMPTY_PIXEL) hill.paint(column, row, "d");
		}
	}
	plantFlag(hill, FRAME);
	drawClimbers(hill);
	return hill.toRows();
}

/** Two people roped together, on their way up La Botica. The contact section shows them arriving. */
export const climbScene = drawClimb();
