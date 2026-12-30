import { ArrowDown } from "lucide-react";

import { BrandLogo } from "@/shared/components/layout/brand-logo";
import { Reveal } from "@/shared/components/motion/reveal";
import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { Pill } from "@/shared/components/ui/pill";
import { PixelScene } from "@/shared/components/ui/pixel-scene";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { whatsappUrl } from "@/shared/lib/whatsapp";
import { CLIMB_COLUMNS, climbScene } from "../data/climb-scene";

export function Hero({
	dict,
	whatsappPrefill,
}: {
	dict: Dictionary["hero"];
	whatsappPrefill: string;
}) {
	return (
		<section
			data-hero
			className="relative flex min-h-svh overflow-x-clip flex-col justify-between gap-8 pt-28 pb-8 lg:gap-0"
		>
			<div className="hero-inner grid-page flex-1 content-center lg:grid-rows-[auto_1fr] lg:content-stretch">
				<Reveal
					variant="hero"
					className="col-span-12 lg:col-start-1 lg:row-start-1"
				>
					<h1 className="u-wide">
						<BrandLogo className="h-auto w-[246px] min-[360px]:w-[328px] sm:w-[492px] lg:w-[574px] xl:w-[656px] 2xl:w-[820px]" />{" "}
						<span className="text-h1 text-text-secondary mt-6 block lg:mt-8">
							{dict.byline}
						</span>
					</h1>
				</Reveal>

				<Reveal
					variant="hero"
					className="hero-meta order-2 col-span-12 mt-10 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:mt-0 lg:self-end lg:text-right"
				>
					<p className="u-label text-text mb-4">{dict.role}</p>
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
						<ArrowLink href="#projects" tone="soft" direction="down">
							{dict.projectsCta}
						</ArrowLink>
					</div>
					<dl className="border-rule mt-8 grid grid-cols-3 gap-x-3 border-t pt-4 lg:hidden">
						{dict.trust.map((item) => (
							<div key={item.label} className="flex min-w-0 flex-col gap-1">
								<dt className="u-label first-letter:uppercase text-text-dim">{item.label}</dt>
								<dd className="text-text order-first text-lg font-medium sm:text-xl">
									{item.value}
								</dd>
							</div>
						))}
					</dl>
				</Reveal>

				<Reveal
					variant="hero"
					className="order-3 col-span-12 mt-12 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:self-end"
				>
					{/* The range spills past the grid and the section clips it at the screen edge. */}
					<PixelScene rows={climbScene} columns={CLIMB_COLUMNS} />
				</Reveal>
			</div>

			{/* The ground of the climb: it runs from edge to edge of the screen. */}
			<div className="border-rule lg:border-t lg:pt-6">
				<div className="grid-page">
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
									<dd className="text-text order-first font-medium">{item.value}</dd>
									<dt className="u-meta text-text-dim">{item.label}</dt>
								</div>
							))}
						</dl>
						<span className="u-label flex items-center gap-2">
							{dict.scroll}
							<ArrowDown aria-hidden size={16} strokeWidth={1.75} />
						</span>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
