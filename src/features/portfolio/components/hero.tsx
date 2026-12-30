"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { Reveal } from "@/shared/components/motion/reveal";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { Pill } from "@/shared/components/ui/pill";
import { Rule } from "@/shared/components/ui/rule";
import { SpotlightOverlay } from "@/shared/components/ui/spotlight-overlay";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { site } from "@/shared/lib/site";
import { whatsappUrl } from "@/shared/lib/whatsapp";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const STEP_SPRING = {
	type: "spring",
	stiffness: 360,
	damping: 30,
	mass: 0.85,
} as const;

export function Hero({
	dict,
	whatsappPrefill,
}: {
	dict: Dictionary["hero"];
	whatsappPrefill: string;
}) {
	const [activeStep, setActiveStep] = useState(0);
	const reduceMotion = useReducedMotion();

	const [highlight, setHighlight] = useState({
		x: 0,
		y: 0,
		width: 0,
		height: 0,
		hasMeasured: false,
	});

	const gridRef = useRef<HTMLOListElement>(null);
	const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

	const measure = useCallback(
		(animate: boolean) => {
			const el = itemRefs.current[activeStep];
			if (!el) return;
			setHighlight({
				x: el.offsetLeft,
				y: el.offsetTop,
				width: el.offsetWidth,
				height: el.offsetHeight,
				hasMeasured: animate,
			});
		},
		[activeStep],
	);

	useLayoutEffect(() => {
		measure(highlight.width > 0);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [measure]);

	useEffect(() => {
		const node = gridRef.current;
		if (!node) return;
		const ro = new ResizeObserver(() => measure(false));
		ro.observe(node);
		return () => ro.disconnect();
	}, [measure]);

	const stepNumber = String(activeStep + 1).padStart(2, "0");
	const totalSteps = String(dict.artifactSteps.length).padStart(2, "0");

	return (
		<section
			data-hero
			className="hero-ambient relative flex min-h-svh flex-col justify-between gap-8 pt-28 pb-8 lg:gap-0"
		>
			<div className="hero-inner grid-page flex-1 content-center">
				<Reveal
					variant="hero"
					className="col-span-12 lg:col-start-1 lg:row-start-1"
				>
					<h1 className="hero-name text-mega u-wide text-text">
						<span className="block whitespace-nowrap">{site.brand}</span>{" "}
						<span className="text-h1 text-text-secondary mt-3 block">
							{dict.byline}
						</span>
					</h1>
				</Reveal>

				<Reveal
					variant="hero"
					className="hero-meta order-2 col-span-12 mt-10 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:mt-0 lg:self-end lg:text-right"
				>
					<p className="u-label text-accent mb-4">{dict.role}</p>
					<ul className="u-meta text-text-dim space-y-1.5">
						{dict.meta.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</Reveal>

				<Reveal
					variant="hero"
					className="hero-copy order-1 col-span-12 mt-10 lg:order-none lg:col-span-6 lg:row-start-2 lg:mt-10"
				>
					<p className="text-lead text-text-secondary max-w-[24ch]">
						{dict.statement}
					</p>
					<p className="text-body text-text-secondary mt-5 max-w-[44ch]">
						{dict.supporting}
					</p>
					<div className="mt-8 flex flex-wrap items-center gap-3">
						<ArrowLink
							href={whatsappUrl(whatsappPrefill)}
							external
							tone="action"
							analyticsEvent="contact_cta_click"
							analyticsSource="hero"
						>
							{dict.whatsappCta}
						</ArrowLink>
						<ArrowLink href="#projects" tone="outline" direction="down">
							{dict.projectsCta}
						</ArrowLink>
					</div>
					<dl className="border-rule mt-8 grid grid-cols-3 gap-x-3 border-t pt-4 lg:hidden">
						{dict.trust.map((item) => (
							<div key={item.label} className="flex min-w-0 flex-col gap-1">
								<dt className="u-label text-text-dim">{item.label}</dt>
								<dd className="u-wide text-text order-first text-lg sm:text-xl">
									{item.value}
								</dd>
							</div>
						))}
					</dl>
				</Reveal>

				<Reveal
					variant="hero"
					className="hero-artifact border-rule bg-surface-inset relative order-3 col-span-12 mt-10 overflow-hidden rounded-2xl border lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:mt-10 lg:self-start"
				>
					<SpotlightOverlay size={320} />

					<div className="border-rule relative z-10 flex items-center justify-between border-b px-5 py-3.5">
						<span className="u-label text-accent">{dict.artifactLabel}</span>
						<span className="u-label text-text-muted inline-flex items-center gap-1 tabular-nums">
							<span>{dict.artifactKind} ·</span>
							<span className="relative inline-flex h-4 min-w-[2ch] items-center justify-center overflow-hidden">
								<AnimatePresence mode="popLayout" initial={false}>
									<m.span
										key={stepNumber}
										initial={
											reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
										}
										animate={{ opacity: 1, y: 0 }}
										exit={
											reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
										}
										transition={{ duration: 0.18, ease: MOTION_EASE }}
									>
										{stepNumber}
									</m.span>
								</AnimatePresence>
							</span>
							<span>/{totalSteps}</span>
						</span>
					</div>

					<ol
						ref={gridRef}
						className="relative z-10 grid grid-cols-2 gap-2.5 p-2.5 md:grid-cols-4 lg:grid-cols-2"
					>
						{highlight.width > 0 ? (
							<m.span
								aria-hidden
								initial={false}
								animate={{
									x: highlight.x,
									y: highlight.y,
									width: highlight.width,
									height: highlight.height,
								}}
								transition={
									reduceMotion || !highlight.hasMeasured
										? { duration: 0 }
										: STEP_SPRING
								}
								className="bg-surface-raised border-rule-strong pointer-events-none absolute top-0 left-0 z-0 rounded-xl border"
							/>
						) : null}

						{dict.artifactSteps.map((step, index) => {
							const selected = activeStep === index;
							const ssrFallbackActive = selected && highlight.width === 0;
							return (
								<li
									key={step}
									ref={(el) => {
										itemRefs.current[index] = el;
									}}
									className="hero-artifact-step relative z-10 min-w-0"
								>
									<m.button
										type="button"
										aria-pressed={selected}
										whileTap={reduceMotion ? undefined : { scale: 0.985 }}
										transition={{ duration: 0.14, ease: MOTION_EASE }}
										onMouseEnter={() => setActiveStep(index)}
										onFocus={() => setActiveStep(index)}
										onClick={() => setActiveStep(index)}
										className={cn(
											"flex h-full w-full min-w-0 cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-colors duration-250 ease-(--ease-motion)",
											ssrFallbackActive
												? "bg-surface-raised border-rule-strong text-text"
												: selected
													? "border-transparent text-text"
													: "border-transparent text-text-secondary hover:text-text",
										)}
									>
										<span className="flex w-full items-center justify-between gap-2">
											<span
												className={cn(
													"u-label transition-colors duration-250",
													selected ? "text-accent" : "text-outline",
												)}
											>
												{String(index + 1).padStart(2, "0")}
											</span>
											<m.span
												aria-hidden
												initial={false}
												animate={
													reduceMotion
														? undefined
														: { scale: selected ? 1 : 0.85 }
												}
												transition={{
													type: "spring",
													stiffness: 440,
													damping: 22,
												}}
												className={cn(
													"block size-2 shrink-0 rounded-full border transition-colors duration-250",
													selected
														? "bg-accent-fill border-on-accent"
														: "border-rule-strong bg-transparent",
												)}
											/>
										</span>
										<span className="u-meta mt-6 break-words">{step}</span>
									</m.button>
								</li>
							);
						})}
					</ol>

					<div
						aria-live="polite"
						className="border-rule relative z-10 flex min-h-14 items-center overflow-hidden border-t px-5 py-3.5 sm:min-h-12"
					>
						<AnimatePresence mode="wait" initial={false}>
							<m.p
								key={activeStep}
								initial={
									reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
								}
								animate={{ opacity: 1, y: 0 }}
								exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
								transition={{ duration: 0.18, ease: MOTION_EASE }}
								className="flex items-center gap-3"
							>
								<span className="u-label text-accent shrink-0 tabular-nums">
									{stepNumber}
								</span>
								<span className="text-body text-text-secondary text-[0.875rem] leading-snug">
									{dict.artifactDeliverables[activeStep] ?? dict.artifactStatus}
								</span>
							</m.p>
						</AnimatePresence>
					</div>
				</Reveal>
			</div>

			<div className="grid-page">
				<Rule className="col-span-12 mb-6 max-lg:hidden" />
				<Reveal
					variant="hero"
					className="col-span-12 flex items-center justify-between gap-6"
				>
					<Pill>{dict.available}</Pill>
					<dl className="hidden items-baseline gap-8 lg:flex">
						{dict.trust.map((item) => (
							<div
								key={item.label}
								className="flex items-baseline gap-2 whitespace-nowrap"
							>
								<dd className="u-wide text-text order-first">{item.value}</dd>
								<dt className="u-meta text-text-dim">{item.label}</dt>
							</div>
						))}
					</dl>
					<span className="u-label flex items-center gap-2">
						{dict.scroll}
						<m.span
							aria-hidden
							animate={reduceMotion ? undefined : { y: [0, 4, 0] }}
							transition={{
								duration: 1.6,
								times: [0, 0.5, 1],
								repeat: Infinity,
								repeatDelay: 1.2,
								ease: "easeInOut",
							}}
							className="inline-flex"
						>
							<ArrowDown aria-hidden size={14} strokeWidth={1.75} />
						</m.span>
					</span>
				</Reveal>
			</div>
		</section>
	);
}
