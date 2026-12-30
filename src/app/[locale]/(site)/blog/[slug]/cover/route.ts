import OpengraphImage, { generateStaticParams } from "../opengraph-image";

export { generateStaticParams };

/**
 * Stable URL for the article cover used in newsletters. Next adds a hash to
 * the `opengraph-image` URL, so emails cannot link to that one directly.
 */
export function GET(
	_request: Request,
	{ params }: { params: Promise<{ locale: string; slug: string }> },
) {
	return OpengraphImage({ params });
}
