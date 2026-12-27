import "server-only";

import { codeToHtml } from "shiki";

import {
	microinteractions,
	type MicrointeractionId,
} from "../data/microinteractions";

/**
 * Highlights every microinteraction snippet at build/server time with the same
 * dual-theme Shiki setup used in blog posts, shipping zero highlighter JS to
 * the browser.
 */
export async function getHighlightedMicrointeractionCode(): Promise<
	Record<MicrointeractionId, string>
> {
	const entries = await Promise.all(
		microinteractions.map(async (item) => {
			const html = await codeToHtml(item.code, {
				lang: "tsx",
				themes: {
					light: "github-light-high-contrast",
					dark: "github-dark-default",
				},
				defaultColor: false,
			});
			return [item.id, html] as const;
		}),
	);

	return Object.fromEntries(entries) as Record<MicrointeractionId, string>;
}
