import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getDictionary } from "@/shared/i18n/get-dictionary";
import { hasLocale, localeTag } from "@/shared/i18n/config";
import { buildAlternates } from "@/shared/lib/seo";
import { site } from "@/shared/lib/site";
import { PageHeader } from "@/shared/components/ui/page-header";
import { MicrointeractionsGallery } from "@/features/portfolio/components/microinteractions/microinteractions-gallery";
import { getHighlightedMicrointeractionCode } from "@/features/portfolio/services/microinteractions-code";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
	params,
}: {
	params: Params;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!hasLocale(locale)) return {};

	const dict = await getDictionary(locale);

	return {
		title: dict.microinteractions.metaTitle,
		description: dict.microinteractions.lead,
		alternates: buildAlternates(locale, "/resources/microinteractions"),
		openGraph: {
			type: "website",
			url: `/${locale}/resources/microinteractions`,
			locale: localeTag[locale].replace("-", "_"),
			siteName: site.brand,
			title: dict.microinteractions.metaTitle,
			description: dict.microinteractions.lead,
		},
		twitter: {
			card: "summary_large_image",
			title: dict.microinteractions.metaTitle,
			description: dict.microinteractions.lead,
		},
	};
}

export default async function MicrointeractionsPage({
	params,
}: {
	params: Params;
}) {
	const { locale } = await params;
	if (!hasLocale(locale)) notFound();

	const [dict, highlightedCode] = await Promise.all([
		getDictionary(locale),
		getHighlightedMicrointeractionCode(),
	]);

	return (
		<main id="main" className="pt-32 pb-[var(--spacing-section)] md:pt-44">
			<div className="grid-page">
				<div className="col-span-12 lg:col-span-10 lg:col-start-2">
					<PageHeader
						backHref={`/${locale}/resources`}
						backLabel={dict.resources.backToResources}
						title={dict.microinteractions.title}
						lead={dict.microinteractions.lead}
					>
						<p className="text-body text-text-dim mt-4 max-w-[58ch]">
							{dict.microinteractions.usageNote}
						</p>
					</PageHeader>
				</div>
			</div>

			<div className="grid-page mt-12 md:mt-16">
				<div className="col-span-12 lg:col-span-10 lg:col-start-2">
					<MicrointeractionsGallery
						locale={locale}
						dict={dict.microinteractions}
						closeLabel={dict.nav.close}
						highlightedCode={highlightedCode}
					/>
				</div>
			</div>
		</main>
	);
}
