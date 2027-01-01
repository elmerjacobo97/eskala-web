"use client";

import { m, type Variants } from "framer-motion";
import type { CSSProperties } from "react";

import { processSteps } from "../data/process";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { SectionHeader } from "@/shared/components/ui/section-header";
import { cn } from "@/shared/lib/cn";
import { HERO_TRANSITION, STAGGER_STEP } from "@/shared/lib/motion";

/** Each step climbs from the floor, in the same order the work happens. */
const RISE: Variants = {
	hidden: { y: "100%" },
	shown: (index: number) => ({
		y: 0,
		transition: { ...HERO_TRANSITION, delay: index * STAGGER_STEP },
	}),
};

const FACES = [
	"bg-surface-inset text-text",
	"bg-surface text-text",
	"bg-surface-raised text-text",
	"bg-accent-fill text-on-accent",
] as const;

export function Process({
	dict,
	locale,
}: {
	dict: Dictionary["process"];
	locale: Locale;
}) {
	return (
		<section
			id="process"
			data-process
			className="border-rule border-t py-[var(--spacing-section)]"
		>
			<div className="grid-page">
				<SectionHeader title={dict.title} lead={dict.lead} />
			</div>

			<div className="page-pad mt-16 md:mt-20 lg:mt-8">
				<m.ol
					initial="hidden"
					whileInView="shown"
					viewport={{ once: true, amount: 0.25 }}
					className="border-rule grid border-b md:grid-cols-2 lg:grid-cols-4 lg:items-end"
				>
					{processSteps.map((step, index) => {
						const face = FACES[index % FACES.length];
						const isLast = index === processSteps.length - 1;

						return (
							<li
								key={step.code}
								style={
									{
										"--step": index,
										"--steps-left": processSteps.length - 1 - index,
									} as CSSProperties
								}
								className="overflow-hidden max-md:mx-[calc(0.75rem*var(--steps-left))] lg:min-h-[calc(28.5rem+3.5rem*var(--step))] lg:[&>div]:min-h-[inherit]"
							>
								<m.div
									data-reveal=""
									variants={RISE}
									custom={index}
									className={cn("h-full p-6 sm:p-8", face)}
								>
									<span
										aria-hidden
										className="u-wide block text-[clamp(3rem,5vw,4.5rem)] leading-none"
									>
										{index + 1}
									</span>
									<h3 className="text-h2 u-wide mt-8">
										{t(step.title, locale)}
									</h3>
									<p
										className={cn(
											"text-body mt-4 max-w-[46ch]",
											!isLast && "text-text-secondary",
										)}
									>
										{t(step.body, locale)}
									</p>
								</m.div>
							</li>
						);
					})}
				</m.ol>
			</div>
		</section>
	);
}
