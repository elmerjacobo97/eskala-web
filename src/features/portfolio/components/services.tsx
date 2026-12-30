"use client";

import { ArrowDown } from "lucide-react";

import {
	longestDeliveryWeeks,
	services,
	type Service,
} from "../data/services";
import type { Dictionary } from "@/shared/i18n/dictionary";
import type { Locale } from "@/shared/i18n/config";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";
import { requestContactScope } from "@/shared/lib/contact-scope";
import { prefersReducedMotion } from "@/shared/lib/motion";
import { Reveal } from "@/shared/components/motion/reveal";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { buttonClasses } from "@/shared/components/ui/button";
import { SectionHeader } from "@/shared/components/ui/section-header";

export function Services({
	dict,
	locale,
}: {
	dict: Dictionary["services"];
	locale: Locale;
}) {
	return (
		<section
			id="services"
			className="border-rule border-t py-[var(--spacing-section)]"
		>
			<div className="grid-page">
				<SectionHeader title={dict.title} lead={dict.lead} />
			</div>

			<div className="grid-page mt-12 md:mt-16">
				<Reveal tall className="col-span-12">
					<ul className="border-rule border-t">
						{services.map((service) => (
							<ServiceRow
								key={service.code}
								service={service}
								dict={dict}
								locale={locale}
							/>
						))}
					</ul>
				</Reveal>

				<Reveal className="col-span-12 mt-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
					<div>
						<p className="text-h3 text-text">{dict.unsureTitle}</p>
						<p className="text-body text-text-secondary mt-2 max-w-[58ch]">
							{dict.unsureBody}
						</p>
					</div>
					<ArrowLink href="#contact" direction="down" className="shrink-0">
						{dict.unsureCta}
					</ArrowLink>
				</Reveal>
			</div>
		</section>
	);
}

function ServiceRow({
	service,
	dict,
	locale,
}: {
	service: Service;
	dict: Dictionary["services"];
	locale: Locale;
}) {
	const title = t(service.title, locale);

	return (
		<li className="group border-rule grid grid-cols-12 gap-x-[var(--spacing-gutter)] gap-y-4 border-b py-8 lg:py-10">
			<h3 className="text-h2 u-wide col-span-12 text-balance lg:col-span-4">
				{title}
			</h3>

			<div className="col-span-12 md:col-span-7 lg:col-span-5">
				<p className="text-lead text-text max-w-[44ch]">
					{t(service.pitch, locale)}
				</p>
				<p className="text-body text-text-secondary mt-3 max-w-[54ch]">
					{t(service.includes, locale)}
				</p>
			</div>

			<div className="col-span-12 mt-2 flex items-center justify-between gap-6 md:col-span-5 md:mt-0 md:items-start lg:col-span-3 lg:flex-col lg:justify-start lg:gap-5 xl:flex-row xl:justify-between">
				<DeliveryWeeks weeks={service.weeks} unit={dict.weeksUnit} />
				<a
					href="#contact"
					aria-label={`${dict.cta}: ${title}`}
					onClick={(event) => handleQuote(event, service.scopeIndex)}
					data-analytics-event="contact_cta_click"
					data-analytics-source={`service-${service.code}`}
					className={buttonClasses({
						tone: "soft",
						className: "group/arrow-link shrink-0",
					})}
				>
					<span>{dict.cta}</span>
					<ArrowDown
						aria-hidden
						size={16}
						strokeWidth={1.75}
						className="inline-block shrink-0 transition-transform duration-250 ease-(--ease-motion) group-hover/arrow-link:translate-y-1 group-focus-visible/arrow-link:translate-y-1"
					/>
				</a>
			</div>
		</li>
	);
}

/** One block per week on a scale shared by every service, so the lengths compare. */
function DeliveryWeeks({
	weeks,
	unit,
}: {
	weeks: Service["weeks"];
	unit: string;
}) {
	return (
		<div>
			<p className="u-meta text-text tabular-nums">
				{weeks.min}–{weeks.max} {unit}
			</p>
			<div aria-hidden className="mt-2.5 flex gap-1">
				{Array.from({ length: longestDeliveryWeeks }, (_, index) => (
					<span
						key={index}
						className={cn(
							"h-2 w-3.5 transition-colors duration-250",
							index < weeks.min
								? "bg-text-dim group-hover:bg-accent-fill"
								: index < weeks.max
									? "bg-rule-strong"
									: "bg-surface-raised",
						)}
					/>
				))}
			</div>
		</div>
	);
}

/** Preselects the service in the contact form; modified clicks stay native. */
function handleQuote(
	event: React.MouseEvent<HTMLAnchorElement>,
	scopeIndex: number,
) {
	if (
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey ||
		event.button !== 0
	) {
		return;
	}

	event.preventDefault();
	requestContactScope(scopeIndex);
	window.history.replaceState(null, "", "#contact");
	document.getElementById("contact")?.scrollIntoView({
		behavior: prefersReducedMotion() ? "auto" : "smooth",
	});
}
