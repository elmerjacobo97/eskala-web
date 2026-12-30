import Image from "next/image";

import type { PersonalProject, Project } from "../data/projects";
import { DitherField } from "./dither-field";
import { ProjectActions, type ProjectActionLabels } from "./project-actions";
import { Reveal } from "@/shared/components/motion/reveal";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";

export function ProjectCard({
	project,
	locale,
	labels,
	onOpenDetails,
}: {
	project: PersonalProject;
	locale: Locale;
	labels: ProjectActionLabels;
	onOpenDetails: (project: Project) => void;
}) {
	return (
		<Reveal
			as="article"
			className="group border-rule bg-surface-inset relative isolate col-span-12 flex flex-col overflow-hidden rounded-2xl border md:col-span-6 lg:col-span-4"
		>
			<div className="flex flex-1 flex-col p-6 xl:p-8">
				<h3 className="text-h2 u-wide">{t(project.title, locale)}</h3>
				<p className="u-meta text-text-dim mt-2">
					{t(project.client, locale)}, {project.year}
				</p>
				<p className="text-body text-text mt-4 max-w-[40ch]">
					{t(project.tagline, locale)}
				</p>
				<ProjectActions
					project={project}
					labels={labels}
					locale={locale}
					onOpenDetails={onOpenDetails}
					size="sm"
					className="mt-auto pt-6"
				/>
			</div>

			<div className="relative aspect-[16/11] overflow-hidden">
				<DitherField pattern={project.pattern} tone={project.tone} />
				{project.cover ? (
					<div className="absolute top-[24%] left-[22%] w-[88%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--ease-motion) motion-safe:group-hover:-translate-y-2">
						<Image
							src={project.cover.src}
							width={project.cover.width}
							height={project.cover.height}
							alt={project.cover.alt[locale]}
							quality={90}
							loading="lazy"
							sizes="(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 30vw"
							className="border-rule-strong h-auto w-full rounded-xl border"
						/>
					</div>
				) : null}
			</div>
		</Reveal>
	);
}
