import { pixelScenes } from "../data/pixel-scenes";
import { isPdfResource, pdfResources, resources } from "../data/resources";
import { PixelScene } from "@/shared/components/ui/pixel-scene";
import { ResourcesGrid } from "./resources-grid";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { Reveal } from "@/shared/components/motion/reveal";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { SectionHeader } from "@/shared/components/ui/section-header";

/** One full row of the shelf; the rest lives on the dedicated `/resources` page. */
const HOME_LIMIT = 4;

const interactiveResources = resources.filter(
	(resource) => !isPdfResource(resource),
);

export function Resources({
	dict,
	locale,
}: {
	dict: Dictionary["resources"];
	locale: Locale;
}) {
	return (
		<section
			id="resources"
			aria-label={dict.title}
			className="border-rule border-t py-[var(--spacing-section)]"
		>
			<div className="grid-page">
				<SectionHeader title={dict.title} lead={dict.lead} />
			</div>

			<div className="grid-page mt-16 md:mt-20">
				<div className="col-span-12">
					<ResourcesGrid
						resources={pdfResources.slice(0, HOME_LIMIT)}
						locale={locale}
						dict={dict}
						layout="shelf"
					/>
					<div className="mt-12">
						<ArrowLink
							href={`/${locale}/resources`}
							analyticsEvent="resource_view"
							analyticsSource="view-all"
						>
							{dict.viewAllLabel}
						</ArrowLink>
					</div>
				</div>

				{interactiveResources.map((resource) => (
					<Reveal
						key={resource.slug}
						as="article"
						className="border-rule bg-surface-inset col-span-12 mt-16 flex flex-col-reverse overflow-hidden rounded-2xl border md:mt-20 lg:flex-row lg:items-stretch"
					>
						<div className="flex flex-col items-start p-6 sm:p-8 lg:w-5/12 lg:p-12">
							<h3 className="text-h2 u-wide">{t(resource.title, locale)}</h3>
							<p className="text-body text-text-secondary mt-4 mb-8 max-w-[48ch]">
								{t(resource.description, locale)}
							</p>
							<ArrowLink
								href={`/${locale}/resources/${resource.slug}`}
								tone="strong"
								className="mt-auto"
								analyticsEvent="resource_view"
								analyticsSource={`home-${resource.slug}`}
							>
								{dict.exploreInteractiveLabel}
							</ArrowLink>
						</div>
						<div className="border-rule bg-surface flex items-center border-b px-[6%] py-[4%] lg:flex-1 lg:border-b-0 lg:border-l">
							<PixelScene rows={pixelScenes[resource.slug]} />
						</div>
					</Reveal>
				))}
			</div>
		</section>
	);
}
