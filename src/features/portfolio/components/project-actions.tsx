import type { Project } from "../data/projects";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { Button, type ButtonSize } from "@/shared/components/ui/button";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";

export type ProjectActionLabels = {
	viewDetails: string;
	openLive: string;
	openRepo: string;
};

/** The live product leads; a project without one links to its code. */
function mainLink({ liveUrl, repoUrl }: Project) {
	if (liveUrl) return { kind: "live", href: liveUrl };
	return repoUrl ? { kind: "repo", href: repoUrl } : null;
}

/** The details and one link. The dialog holds every link of the project. */
export function ProjectActions({
	project,
	labels,
	locale,
	onOpenDetails,
	size = "md",
	className,
}: {
	project: Project;
	labels: ProjectActionLabels;
	locale: Locale;
	onOpenDetails: (project: Project) => void;
	size?: Exclude<ButtonSize, "icon">;
	className?: string;
}) {
	const link = mainLink(project);

	return (
		<div className={cn("flex flex-wrap items-center gap-2", className)}>
			{project.body.length > 0 ? (
				<Button
					onClick={() => onOpenDetails(project)}
					aria-label={`${labels.viewDetails}: ${t(project.title, locale)}`}
					data-analytics-event="project_view"
					data-analytics-source={`${project.slug}-details`}
					tone="strong"
					size={size}
				>
					{labels.viewDetails}
				</Button>
			) : null}
			{link ? (
				<ArrowLink
					href={link.href}
					external
					size={size}
					analyticsEvent="project_view"
					analyticsSource={`${project.slug}-${link.kind}`}
				>
					{link.kind === "live" ? labels.openLive : labels.openRepo}
				</ArrowLink>
			) : null}
		</div>
	);
}
