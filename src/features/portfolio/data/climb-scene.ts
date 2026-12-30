import type { PixelRows } from "@/shared/components/ui/pixel-scene";

/** Columns of the climb itself; the range after them only fills the way to the screen edge. */
export const CLIMB_COLUMNS = 112;

/** Skyline after the climb, as [column, row] corners. It outlasts the widest side margin. */
const RANGE_SKYLINE = [
	[112, 33],
	[119, 40],
	[122, 40],
	[135, 27],
	[138, 27],
	[152, 41],
	[156, 41],
	[164, 33],
	[166, 33],
	[176, 43],
	[180, 43],
	[195, 28],
	[198, 28],
	[213, 43],
	[217, 43],
	[227, 33],
	[230, 33],
	[240, 43],
	[320, 43],
] as const;

/** Where the slope of the main mountain leaves the climb, going down one pixel per column. */
const SLOPE_EXIT_ROW = 48;

function skylineRow(column: number): number {
	const end = RANGE_SKYLINE.findIndex(([corner]) => corner > column);
	if (end < 1) return RANGE_SKYLINE[RANGE_SKYLINE.length - 1][1];
	const [startColumn, startRow] = RANGE_SKYLINE[end - 1];
	const [endColumn, endRow] = RANGE_SKYLINE[end];
	const progress = (column - startColumn) / (endColumn - startColumn);
	return Math.round(startRow + progress * (endRow - startRow));
}

function rangePixel(column: number, row: number): string {
	const skyline = skylineRow(column);
	if (row < skyline) return ".";
	if (row === SLOPE_EXIT_ROW + column - CLIMB_COLUMNS) return "b";
	return row === skyline ? "a" : "d";
}

function withRange(rows: PixelRows): PixelRows {
	const lastColumn = RANGE_SKYLINE[RANGE_SKYLINE.length - 1][0];
	return rows.map((climb, row) => {
		const range = Array.from({ length: lastColumn - CLIMB_COLUMNS }, (_, index) =>
			rangePixel(CLIMB_COLUMNS + index, row),
		);
		return climb + range.join("");
	});
}

/** Two people roped together, on their way up to the flag. The contact section shows them arriving. */
export const climbScene = withRange([
	"................................................................................................................",
	"...................................................................................coooooo......................",
	"...................................................................................coooooooo....................",
	"...................................................................................cooooooooo...................",
	"...................................................................................coooooooo....................",
	"...................................................................................coooooo......................",
	"...................................................................................c............................",
	"...................................................................................c............................",
	"...................................................................................c............................",
	"...................................................................................c............................",
	"...................................................................................c............................",
	"................................................................................ccccccb.........................",
	"...............................................................................cwwwwbbbb........................",
	"...............................................................................wwwwwbbbb........................",
	"..............................................................................cwwwwwbbbbb.......................",
	".............................................................................cwwwwwwbbbbbb......................",
	"............................................................................cwwwwwwwbbbbbbb.....................",
	"............................................................................wwwwwwwwwwwwbbbb....................",
	"...........................................................................cwwwwwwwwwwwwbbbb....................",
	"..........................................................................cwwwwwwwwwwwwwdbbbb...................",
	".........................................................................cwwwwwwbwwwwdwwadbbab..................",
	".........................................................................bwwwwdwdwwwwbwwdadbda..................",
	"........................................................................cdwwwwbwbwwwwdadadadadb.................",
	"...........................................................cc...........wbdbwwdddwwwdddadddadddb................",
	"...........................................................cc..........cbbbdwwbdbwwdbdadadadadadb...............",
	".........................................................bccc.........cbdddddwddddwddddddadddadddb......a.......",
	"........................................................bbccccc.......bdbdbdbwbdbdwdddadadadadadadb....ada......",
	"........................................................bbccc..c.....cdbdddddddddddddddddddadddadddb..addda.....",
	"........................................................bbccc.......cbbdbdbdbdbdbdbdddddddadadadadad.addddda....",
	"..........................................................ccc.......dbdddddddddddddddddddddddadddaddbddddddda...",
	".......................................................b..c.cc.....cddbdddbdddbdddddddddddadadadadadadddddddda..",
	"......................................................b..cc..c....cddddddddddddddddddddddddddddddddddbdddddddda.",
	"..................................aa.................b...c...cc...bdbdbdbdbdddddddddddbdadadadadadadadddddddddda",
	".................................adda...............b...ccccccccccdddddddddddddddddddbddddddddddddddddbddddddddd",
	"................................adddda..cc.......aaba.ccbdbdddbdddbdddbdddddddddddddbdbdadadadadadadadaddddddddd",
	"...............................adddddda.cc.....aadbddcdbdbdddddddddddddddddddddddbdbdbdbdddddddddddddddbdddddddd",
	"..............................adddddddbccc....adbbddcdbdbdddbdddbdddbdddddddddddbdbdbdbdadadadadadadadaddddddddd",
	".............................adddddddbbcccc.aabbdddddbdbdbdddddddddddddddddddddddbdbdbdbdbddddddddddddddbddddddd",
	"............................addddddddbbccc.ccbdddddcbdbdddbdddbdddbdddddddddddddbdbdbdbdbdbdadadadadadadabdddddd",
	"...........................addddddddddbcccadddddddcbdddddddddddddddddddddddddddbdddbdddbdddddddddddddddddddddddd",
	"..........................addddddddddddccccddddddcbdbdddbdddbdddbdddddddddddddbdbdbdbdbdbdddadadadadadadadbddddd",
	".........................adddddddddddddcddcdddddcbdbdddddddddddddddddddddddbdbdbdbdbdddddddddddddddddddddddbdddd",
	"........................adddddddddddddccddcdddddddbdddbdddbdddddddddddddbdbdbdbdbdbdddbdddadddadddadddadddaddddd",
	".......................addddddddddddddcdddccdddcdddddddddddddddddddddddbdddbddddddddddddddddddddddddddddddddbddd",
	"..............aa......addddddddddddddccccccccccdbdddbdddbdddddddddddbdbdbdbdbdddbdddbdddbdddadddadddadddadddabdd",
	".............addaa...addddddddddddddcbdbdbdddddddddddddddddddddddddbdbdbdbdbdddddddddddddddddddddddddddddddddddd",
	"............adddddaa.ddddddddddddddcbdbdbdddddddddddddddddddddddddbdbdbdbdbdddddddddddddddadddadddadddadddadddbd",
	"...........addddddddadddddddddddddcbdddbdddddddddddddddddddddddddddbdddbdddbdddddddddddddddddddddddddddddddddddb",
	"..........adddddddddddddddddddddddbdbdbdbdddbdddbdddbdddddddddddddbdbdbdbdbdbdddbdddbdddddddddddadddadddadddaddd",
	".........adddddddddddddddddddddddcdddbdddddddddddddddddddddddddddbdddbdddddddddddddddddddddddddddddddddddddddddd",
	"........adddddddddddddddddddddddcdbdbdbdddddddddddddddddddddddbdbdbdbdbddddddddddddddddddddddddddddddddddddddddd",
	".......adddddddddddddddddddddddcdddbdddddddddddddddddddddddddddbdddbdddddddddddddddddddddddddddddddddddddddddddd",
	"......adddddddddddddddddcccccccdbdddddddddddddddddddddddbdbdbdbdbdddddddddddddddddddddddddbdadddadddadddadddaddd",
	".....adddddddddddddddddcdbdddbdddddddddddddddddddddddddddbdddbdddddddddddddddddddddddddddbdddddddddddddddddddddd",
	"....addddddddddddddddccdbdbdbdddddddddddddddddddddddddbdbdbdbdbdddddddddddddddddddddddbdbdbddddddddddddddddddddd",
	"...addddddddddddddddcddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
	"..addddddddddddddddcbdbdbdbdddddddddddddddddddddddbdbdbdbdbdddddddddddddddddddddddddbdbdbdbddddddddddddddddddddd",
	".addddddddddddddddcddbdddbdddddddddddddddddddddddddddbdddbdddddddddddddddddddddddddddbdddbdddbdddddddddddddddddd",
]);
