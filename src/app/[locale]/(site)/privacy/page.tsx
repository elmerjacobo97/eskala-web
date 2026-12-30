import type { Metadata } from "next";
import { Fragment } from "react";
import { notFound } from "next/navigation";

import { getDictionary } from "@/shared/i18n/get-dictionary";
import { hasLocale, localeTag } from "@/shared/i18n/config";
import {
	DesktopTableOfContents,
	MobileTableOfContents,
	type PageHeading,
} from "@/shared/components/layout/table-of-contents";
import { CookieSettingsButton } from "@/shared/components/layout/cookie-settings-button";
import { PageHeader } from "@/shared/components/ui/page-header";
import { buildAlternates } from "@/shared/lib/seo";
import { site } from "@/shared/lib/site";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!hasLocale(locale)) return {};

	const dict = await getDictionary(locale);

	return {
		title: dict.privacy.title,
		description: dict.privacy.lead,
		alternates: buildAlternates(locale, "/privacy"),
		openGraph: {
			type: "website",
			url: `/${locale}/privacy`,
			locale: localeTag[locale].replace("-", "_"),
			siteName: site.brand,
			title: dict.privacy.title,
			description: dict.privacy.lead,
		},
		twitter: {
			card: "summary_large_image",
			title: dict.privacy.title,
			description: dict.privacy.lead,
		},
	};
}

export default async function PrivacyPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!hasLocale(locale)) notFound();

	const dict = await getDictionary(locale);

	const headings: PageHeading[] = dict.privacy.sections.map(({ id, title }) => ({
		id,
		text: title,
		level: 2,
	}));

	return (
		<main id="main" className="pt-16 pb-[var(--spacing-section)] lg:pt-44">
			<MobileTableOfContents title={dict.nav.tocTitle} headings={headings} />

			<article className="grid-page pt-10 md:pt-14 lg:pt-0">
				<div className="reading-column col-span-12 lg:col-span-8 lg:col-start-1 xl:col-span-7 xl:col-start-2">
					<PageHeader
						backHref={`/${locale}`}
						backLabel={dict.privacy.back}
						title={dict.privacy.title}
						lead={dict.privacy.lead}
					/>

					<div className="post-body mt-12">
						{dict.privacy.sections.map((section) => (
							<Fragment key={section.id}>
								<h2 id={section.id}>{section.title}</h2>
								{section.paragraphs.map((paragraph) => (
									<p key={paragraph}>{paragraph}</p>
								))}
								{section.id === "cookies" ? (
									<CookieSettingsButton label={dict.cookies.settings} />
								) : null}
							</Fragment>
						))}
					</div>
				</div>

				<DesktopTableOfContents
					title={dict.nav.tocTitle}
					headings={headings}
				/>
			</article>
		</main>
	);
}
