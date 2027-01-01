import { ViewTransition } from "react";
import { Download } from "lucide-react";

import { pixelScenes } from "../data/pixel-scenes";
import { resourceScenes } from "../data/resource-scenes";
import {
	isPdfResource,
	resourceCategory,
	type Resource,
} from "../data/resources";
import { PixelScene } from "@/shared/components/ui/pixel-scene";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";
import { TransitionLink } from "@/shared/components/motion/transition-link";
import { buttonClasses } from "@/shared/components/ui/button";

/** `shelf` is the short row on the home page; `index` is the full `/resources` list. */
export type ResourceLayout = "shelf" | "index";

/**
 * The drawing of the topic leads, large enough for its pixels to match the ones
 * of the section titles. The title link covers the whole card.
 */
export function ResourceCard({
	resource,
	locale,
	dict,
	layout,
}: {
	resource: Resource;
	locale: Locale;
	dict: Dictionary["resources"];
	layout: ResourceLayout;
}) {
	const isIndex = layout === "index";
	// The index sits right under the page `h1`; the shelf sits under a section `h2`.
	const Heading = isIndex ? "h2" : "h3";

	const title = t(resource.title, locale);
	const description = t(resource.description, locale);
	const isPdf = isPdfResource(resource);
	const facts = isPdf
		? [
				dict.formatLabel,
				`${resource.pages} ${dict.pagesUnit}`,
				dict.languageBadge,
			]
		: [dict.interactiveFormatLabel, `${resource.itemCount} ${dict.demosUnit}`];
	const searchText = [
		title,
		description,
		resourceCategory(resource, locale),
		resource.kind,
		resource.slug,
		...resource.tags,
	].join(" ");

	return (
		<article
			className="border-rule bg-surface-inset group relative flex flex-col overflow-hidden rounded-2xl border [&[hidden]]:hidden"
			data-resource-search={searchText}
			data-resource-kind={resource.kind}
		>
			<div className="bg-surface group-hover:bg-surface-raised flex aspect-square items-center justify-center transition-colors duration-250 sm:aspect-[4/3]">
				<div
					className={cn(
						"motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-(--ease-motion) motion-safe:group-hover:-translate-y-2",
						isPdf ? "w-3/5 sm:w-1/2" : "w-4/5",
					)}
				>
					<PixelScene
						rows={(isPdf ? resourceScenes : pixelScenes)[resource.slug]}
					/>
				</div>
			</div>

			<div className="flex flex-1 flex-col p-4 sm:p-6">
				<Heading className="text-h3 font-medium wrap-break-word hyphens-auto">
					<ViewTransition
						name={`resource-title-${resource.slug}`}
						share="morph"
						default="none"
					>
						<TransitionLink
							href={`/${locale}/resources/${resource.slug}`}
							className="group-hover:text-accent transition-colors duration-200 after:absolute after:inset-0"
						>
							{title}
						</TransitionLink>
					</ViewTransition>
				</Heading>

				{isIndex ? (
					<p className="text-meta text-text-secondary mt-2 hidden sm:block">
						{description}
					</p>
				) : null}

				<div className="mt-auto flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
					<p className="u-label text-text-dim">
						{facts.filter(Boolean).join(", ")}
					</p>
					{isPdf ? (
						<a
							href={`/downloads/${resource.file.split("/").pop()}`}
							download
							aria-label={`${dict.downloadLabel}: ${title}`}
							data-analytics-event="resource_download"
							data-analytics-source={resource.slug}
							className={buttonClasses({
								tone: "soft",
								size: "sm",
								className: "relative",
							})}
						>
							{dict.downloadLabel}
							<Download aria-hidden size={14} strokeWidth={1.75} />
						</a>
					) : null}
				</div>
			</div>
		</article>
	);
}
