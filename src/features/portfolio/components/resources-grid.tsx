import { type Resource } from "../data/resources";
import { ResourceCard, type ResourceLayout } from "./resource-card";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { Reveal } from "@/shared/components/motion/reveal";
import { cn } from "@/shared/lib/cn";

/**
 * The cards shared by the home section (a short slice of `resources`) and the
 * `/resources` page (the full list).
 */
export function ResourcesGrid({
	resources,
	locale,
	dict,
	layout,
}: {
	resources: readonly Resource[];
	locale: Locale;
	dict: Dictionary["resources"];
	layout: ResourceLayout;
}) {
	return (
		<Reveal
			tall
			className={cn(
				"grid grid-cols-2 gap-3 sm:gap-6",
				layout === "index" ? "lg:grid-cols-3" : "lg:grid-cols-4",
			)}
		>
			{resources.map((resource) => (
				<ResourceCard
					key={resource.slug}
					resource={resource}
					locale={locale}
					dict={dict}
					layout={layout}
				/>
			))}
		</Reveal>
	);
}
