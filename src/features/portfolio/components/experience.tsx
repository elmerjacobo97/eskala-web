"use client";

import { useState, type ReactNode } from "react";

import {
	experienceByCompany,
	formatMetricValue,
	type Project,
} from "../data/projects";
import { pixelScenes } from "../data/pixel-scenes";
import { CaseStudyDialog } from "./case-study-dialog";
import { MediaPlate } from "./media-plate";
import { PixelScene } from "@/shared/components/ui/pixel-scene";
import { ProjectActions } from "./project-actions";
import { MediaReveal, Reveal } from "@/shared/components/motion/reveal";
import { SectionHeader } from "@/shared/components/ui/section-header";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { t } from "@/shared/i18n/t";

type ItemProps = {
	project: Project;
	dict: Dictionary["experience"];
	locale: Locale;
	onOpenDetails: (project: Project) => void;
};

export function Experience({
	dict,
	locale,
}: {
	dict: Dictionary["experience"];
	locale: Locale;
}) {
	const [selectedProject, setSelectedProject] = useState<Project | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);

	function handleOpenDetails(project: Project) {
		setSelectedProject(project);
		setDialogOpen(true);
	}

	const itemProps = { dict, locale, onOpenDetails: handleOpenDetails };

	return (
		<section
			id="experience"
			aria-label={dict.title}
			className="border-rule border-t py-[var(--spacing-section)]"
		>
			<div className="grid-page">
				<SectionHeader title={dict.title} lead={dict.lead} />
			</div>

			<div className="grid-page mt-12 gap-y-20 md:mt-16 lg:gap-y-28">
				{experienceByCompany().map(({ name, projects }) =>
					projects.length === 1 ? (
						<FeaturedProduct key={name} project={projects[0]} {...itemProps} />
					) : (
						<div key={name} className="col-span-12">
							<Reveal className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
								<h3 className="text-group u-wide">{name}</h3>
								<p className="u-meta text-text-dim tabular-nums">
									{projects.length} {dict.productsUnit}, {yearRange(projects)}
								</p>
							</Reveal>
							<ul className="mt-8 grid gap-4 md:grid-cols-2 xl:gap-5 lg:grid-cols-4">
								{projects.map((project) => (
									<ProductCard
										key={project.slug}
										project={project}
										{...itemProps}
									/>
								))}
							</ul>
						</div>
					),
				)}
			</div>

			<CaseStudyDialog
				open={dialogOpen}
				project={selectedProject}
				locale={locale}
				labels={{
					close: dict.close,
					openLive: dict.openLive,
					openRepo: dict.openRepo,
					stackLabel: dict.stackLabel,
				}}
				onClose={() => setDialogOpen(false)}
			/>
		</section>
	);
}

function yearRange(projects: readonly Project[]) {
	const years = projects.map((project) => project.year);
	return `${Math.min(...years)}–${Math.max(...years)}`;
}

function FeaturedProduct(props: ItemProps) {
	const { project, locale } = props;
	const [fact] = project.metrics;

	return (
		<article className="group col-span-12 grid grid-cols-12 items-center gap-x-[var(--spacing-gutter)] gap-y-8">
			<MediaReveal className="col-span-12 lg:order-last lg:col-span-7 lg:col-start-6">
				<MediaPlate project={project} locale={locale} />
			</MediaReveal>
			<Reveal className="col-span-12 lg:col-span-5 lg:pr-8">
				<h3 className="text-group u-wide">{t(project.title, locale)}</h3>
				<ProductMeta project={project} locale={locale} />
				<p className="text-lead text-text mt-6 max-w-[34ch]">
					{t(project.tagline, locale)}
				</p>
				{fact ? (
					<p className="mt-8 flex items-baseline gap-3">
						<span className="text-group u-wide text-accent">
							{formatMetricValue(fact.value, locale)}
						</span>
						<span className="text-body text-text-secondary">
							{t(fact.label, locale)}
						</span>
					</p>
				) : null}
				<ProjectActions {...props} labels={props.dict} className="mt-8" />
			</Reveal>
		</article>
	);
}

function ProductCard(props: ItemProps) {
	const { project, locale } = props;
	const [fact] = project.metrics;
	const scene = pixelScenes[project.slug];

	return (
		<Reveal
			as="li"
			className="group border-rule bg-surface-inset hover:border-rule-strong flex flex-col overflow-hidden rounded-2xl border transition-colors duration-250"
		>
			{scene ? (
				<PixelScene rows={scene} className="border-rule bg-surface border-b px-[6%] pt-[5%]" />
			) : null}
			<div className="flex flex-1 flex-col p-6 lg:p-4 xl:p-6">
				<h4 className="text-h3 font-medium">{t(project.title, locale)}</h4>
				<p className="text-meta text-text-secondary mt-2 mb-6">
					{t(project.tagline, locale)}
				</p>
				<dl className="border-rule mt-auto space-y-2 border-t pt-4">
					<CardFact label={t(project.role, locale)} value={project.year} />
					{fact ? (
						<CardFact
							label={t(fact.label, locale)}
							value={formatMetricValue(fact.value, locale)}
						/>
					) : null}
				</dl>
				<ProjectActions {...props} labels={props.dict} size="sm" className="mt-5" />
			</div>
		</Reveal>
	);
}

function CardFact({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex flex-wrap items-baseline justify-between gap-x-2">
			<dt className="u-label first-letter:uppercase">{label}</dt>
			<dd className="text-meta text-text font-medium tabular-nums">{value}</dd>
		</div>
	);
}

function ProductMeta({
	project,
	locale,
}: {
	project: Project;
	locale: Locale;
}) {
	return (
		<p className="u-meta text-text-dim mt-3">
			{t(project.role, locale)}, {project.year}
		</p>
	);
}
