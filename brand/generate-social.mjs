// Renders every social image into brand/social: node brand/generate-social.mjs [name filter]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const BRAND = import.meta.dirname;
const ROOT = join(BRAND, "..");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// The website modules import each other without an extension; Node needs it.
registerHooks({
	resolve(specifier, context, next) {
		const isSiteModule = specifier.startsWith("./") && context.parentURL?.endsWith(".ts");
		return next(isSiteModule ? `${specifier}.ts` : specifier, context);
	},
});
const { createHill, drawClimbers, plantFlag } = await import("../src/shared/lib/la-botica.ts");
const { toPixelPaths } = await import("../src/shared/lib/pixel-paths.ts");

const INK = "#131312";
const CHALK = "#F0EEE8";
const OCHRE = "#F4B740";
const FILLS = { b: "#8F8C84", c: CHALK, o: OCHRE, e: "#2B3320", g: "#46532E", h: "#6F7F3E", t: "#1E2618" };

const OFFER = "Creo webs, apps móviles y sistemas a medida para negocios.";
const PRODUCTS = "Productos y herramientas para developers, hechos en Perú.";

const fileUrl = (path) => pathToFileURL(join(ROOT, path)).href;
const svgFile = (name, width) =>
	readFileSync(join(BRAND, "logos", `${name}.svg`), "utf8").replace(
		/<svg[^>]*>/,
		(tag) => tag.replace(/ (width|height)="[^"]*"/g, "").replace("<svg", `<svg width="${width}"`),
	);

/** `summit` is in pixels of the image, so each network can keep it away from its own crops. */
function hillLayer({ width, height, pixel, summit, scale }) {
	const frame = {
		columns: Math.ceil(width / pixel),
		rows: Math.ceil(height / pixel),
		summitColumn: Math.round(summit[0] / pixel),
		summitRow: Math.round(summit[1] / pixel),
		scale,
		stretch: 1.35,
	};
	const hill = createHill(frame);
	plantFlag(hill, frame);
	drawClimbers(hill);
	const paths = [...toPixelPaths(hill.toRows())].map(([key, path]) => `<path fill="${FILLS[key]}" d="${path}"/>`);
	return `<svg class="hill" viewBox="0 0 ${frame.columns} ${frame.rows}" width="${frame.columns * pixel}" height="${frame.rows * pixel}" shape-rendering="crispEdges">${paths.join("")}</svg>`;
}

/** Text block: the logo renders at whole multiples of its 82px grid to stay sharp. */
function textLayer({ at, textWidth, logo, title, titleSize, text, textSize, url = true }) {
	return `<div class="text" style="left:${at[0]}px;top:${at[1]}px;width:${textWidth}px;font-size:${textSize}px">
		${logo ? svgFile("eskala-logo-dark", 82 * logo) : ""}
		${title ? `<h1 style="font-size:${titleSize}px">${title}</h1>` : ""}
		${text ? `<p>${text}</p>` : ""}
		${url ? "<p class=\"url\">eskala.dev</p>" : ""}
	</div>`;
}

const scene = (size, hill, text) => ({ ...size, body: hillLayer({ ...size, ...hill }) + (text ? textLayer(text) : "") });
const NAME = "Elmer Jacobo";

const images = {
	"profile/elmer-photo-1080": {
		width: 1080,
		height: 1080,
		body: `<img src="${fileUrl("public/images/profile/elmer-jacobo-portrait.jpg")}" style="position:absolute;width:1240px;left:-147px;top:-60px">`,
	},
	"profile/eskala-symbol-1080": {
		width: 1080,
		height: 1080,
		body: `<div style="position:absolute;left:280px;top:280px">${svgFile("eskala-symbol-dark", 520)}</div>`,
	},
	"linkedin/personal-cover-1584x396": scene(
		{ width: 1584, height: 396 },
		{ pixel: 4, summit: [1330, 130], scale: 0.1 },
		{ at: [484, 48], textWidth: 460, logo: 2, title: NAME, titleSize: 76, text: OFFER, textSize: 27 },
	),
	"linkedin/company-cover-1512x256": scene(
		{ width: 1512, height: 256 },
		{ pixel: 3, summit: [1200, 92], scale: 0.085 },
		{ at: [400, 46], textWidth: 460, logo: 4, text: PRODUCTS, textSize: 24, url: false },
	),
	"github/repo-social-preview-1280x640": scene(
		{ width: 1280, height: 640 },
		{ pixel: 5, summit: [1000, 330], scale: 0.1 },
		{ at: [80, 80], textWidth: 560, logo: 7, text: PRODUCTS, textSize: 32 },
	),
	"facebook/page-cover-1702x630": scene(
		{ width: 1702, height: 630 },
		{ pixel: 6, summit: [1340, 250], scale: 0.095 },
		{ at: [150, 96], textWidth: 680, logo: 7, text: OFFER, textSize: 36 },
	),
	"x/header-1500x500": scene(
		{ width: 1500, height: 500 },
		{ pixel: 5, summit: [1210, 200], scale: 0.095 },
		{ at: [90, 90], textWidth: 620, logo: 2, title: NAME, titleSize: 84, text: OFFER, textSize: 28, url: false },
	),
	// Phones only show the middle 1544x423, from (508, 508).
	"youtube/banner-2560x1440": scene(
		{ width: 2560, height: 1440 },
		{ pixel: 8, summit: [1820, 660], scale: 0.1 },
		{ at: [540, 548], textWidth: 680, logo: 7, text: OFFER, textSize: 38 },
	),
	// TikTok does not document the crop of its profile cover: no text, and the climb stays in the middle band.
	"tiktok/profile-cover-1500x1000": scene(
		{ width: 1500, height: 1000 },
		{ pixel: 6, summit: [960, 430], scale: 0.11 },
	),
	// The middle stays empty for the title of each video; the profile grid crops the top and the bottom.
	"tiktok/video-cover-base-1080x1920": scene(
		{ width: 1080, height: 1920 },
		{ pixel: 8, summit: [740, 1290], scale: 0.085 },
		{ at: [90, 290], textWidth: 800, logo: 5, url: false },
	),
	"instagram/post-base-1080x1350": scene(
		{ width: 1080, height: 1350 },
		{ pixel: 8, summit: [740, 920], scale: 0.085 },
		{ at: [90, 90], textWidth: 800, logo: 5, url: false },
	),
};

const html = ({ width, height, body }) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Pixel;src:url("${fileUrl("content/resources/fonts/geist-pixel-square.woff2")}")}
@font-face{font-family:Sans;src:url("${fileUrl("content/resources/fonts/geist-sans-regular.woff2")}")}
*{margin:0;box-sizing:border-box}svg,img{display:block}
body{width:${width}px;height:${height}px;position:relative;overflow:hidden;background:${INK};color:#CBC8BF;font-family:Sans}
.hill{position:absolute;left:0;top:0}.text{position:absolute;line-height:1.4}
h1{font:400 1em/1.1 Pixel;color:${CHALK};margin-top:.25em;white-space:nowrap}p{margin-top:.7em}svg+p{margin-top:1.1em}.url{color:${OCHRE}}
</style>${body}`;

const workDir = mkdtempSync(join(tmpdir(), "eskala-social-"));
const filter = process.argv[2] ?? "";
try {
	for (const [name, image] of Object.entries(images).filter(([name]) => name.includes(filter))) {
		const page = join(workDir, "page.html");
		const output = join(BRAND, "social", `${name}.png`);
		mkdirSync(dirname(output), { recursive: true });
		writeFileSync(page, html(image));
		execFileSync(CHROME, [
			"--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
			"--virtual-time-budget=3000", `--user-data-dir=${join(workDir, "chrome")}`,
			`--window-size=${image.width},${image.height}`, `--screenshot=${output}`, pathToFileURL(page).href,
		], { stdio: "ignore", timeout: 30_000 });
		console.log(output);
	}
} finally {
	rmSync(workDir, { recursive: true, force: true });
}
