"use client";

import { useMemo, useState } from "react";
import { m } from "framer-motion";

import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";
import type { MonthlyContribution } from "../services/github";

/** Pixels in one row of a month's pile. */
const PILE_COLUMNS = 4;
/** Tallest pile the chart allows, in pixels. */
const MAX_PIXELS = 60;
const PIXEL_VALUES = [1, 2, 5, 10, 20, 50, 100] as const;
/** Side of a pixel inside its 1×1 cell; the rest is the gap. */
const PIXEL_SIDE = 0.86;

/** Contributions per pixel: the smallest round value that fits the busiest month. */
function pixelValueFor(maxCount: number): number {
	return (
		PIXEL_VALUES.find((value) => maxCount / value <= MAX_PIXELS) ??
		PIXEL_VALUES[PIXEL_VALUES.length - 1]
	);
}

function pileSize(count: number, pixelValue: number): number {
	return count === 0 ? 0 : Math.max(1, Math.round(count / pixelValue));
}

/** Pixels fill each row from the left, from the floor up. */
function pilePath(pixels: number, rows: number): string {
	return Array.from({ length: pixels }, (_, index) => {
		const x = index % PILE_COLUMNS;
		const y = rows - 1 - Math.floor(index / PILE_COLUMNS);
		return `M${x} ${y}h${PIXEL_SIDE}v${PIXEL_SIDE}h-${PIXEL_SIDE}z`;
	}).join("");
}

export function GithubMonthlyChart({
	monthly,
	peakKey,
	totalContributions,
	locale,
	labels,
}: {
	monthly: MonthlyContribution[];
	peakKey: string;
	totalContributions: number;
	locale: Locale;
	labels: Dictionary["about"]["activity"]["chart"];
}) {
	const reduced = useReducedMotion();
	const [activeKey, setActiveKey] = useState(peakKey);

	const formatMonth = useMemo(() => {
		const formatters = {
			short: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }),
			full: new Intl.DateTimeFormat(locale, {
				month: "long",
				year: "numeric",
				timeZone: "UTC",
			}),
		};
		return (item: MonthlyContribution, style: keyof typeof formatters) => {
			const label = formatters[style]
				.format(new Date(Date.UTC(item.year, item.month - 1, 1)))
				.replace(/\.$/, "");
			return label.charAt(0).toUpperCase() + label.slice(1);
		};
	}, [locale]);

	const maxCount = Math.max(1, ...monthly.map((item) => item.count));
	const pixelValue = pixelValueFor(maxCount);
	const rows = Math.ceil(pileSize(maxCount, pixelValue) / PILE_COLUMNS);
	const active =
		monthly.find((item) => item.key === activeKey) ?? monthly[monthly.length - 1];

	const unit = (count: number) =>
		count === 1 ? labels.contributionSingular : labels.contributionPlural;
	const share =
		active && totalContributions > 0
			? Math.round((active.count / totalContributions) * 100)
			: 0;

	return (
		<div>
			{/* Always two lines: month names differ in length and would move the chart. */}
			<div className="space-y-1">
				{active ? (
					<p className="u-meta text-text-secondary truncate tabular-nums">
						<span className="text-accent">{formatMonth(active, "full")}</span> ·{" "}
						<span className="text-text">{active.count}</span> {unit(active.count)}
						<span className="max-sm:hidden">
							{" "}
							· {active.activeDays} {labels.activeDaysShort} · {share}%{" "}
							{labels.ofYearShort}
						</span>
					</p>
				) : null}
				<p className="u-label flex items-center gap-2">
					<span aria-hidden className="bg-text-dim size-2.5" />
					{labels.pixelLegend.replace("{count}", String(pixelValue))}
				</p>
			</div>

			<div
				role="group"
				aria-label={labels.monthlyAria}
				className="mt-8 flex"
			>
				{monthly.map((item, index) => {
					const isActive = item.key === active?.key;
					const pixels = pileSize(item.count, pixelValue);
					const emptyRows = rows - Math.ceil(pixels / PILE_COLUMNS);

					return (
						<button
							key={item.key}
							type="button"
							aria-pressed={isActive}
							aria-label={`${formatMonth(item, "full")}: ${item.count} ${unit(item.count)}`}
							onMouseEnter={() => setActiveKey(item.key)}
							onFocus={() => setActiveKey(item.key)}
							onClick={() => setActiveKey(item.key)}
							className="min-w-0 flex-1 cursor-pointer rounded-lg"
						>
							<span className="relative mx-auto block w-[92%] pt-7 md:w-4/5">
								<m.svg
									aria-hidden
									viewBox={`0 0 ${PILE_COLUMNS} ${rows}`}
									className={cn(
										"block h-auto w-full transition-colors duration-200",
										isActive ? "text-accent-fill" : "text-outline",
									)}
									initial={reduced ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
									// Not `whileInView`: a fully clipped element never counts as in view.
									animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
									transition={{
										duration: 0.45,
										delay: index * 0.02,
										// One whole row at a time, so no pixel is ever cut.
										ease: (progress) => Math.floor(progress * rows) / rows,
									}}
								>
									<path d={pilePath(pixels, rows)} fill="currentColor" />
								</m.svg>
								{/* Rides on top of the pile: its offset is the empty share of the drawing. */}
								<span className="pointer-events-none absolute inset-x-0 top-0 bottom-0 flex flex-col">
									<span style={{ flexGrow: emptyRows }} />
									<span
										className={cn(
											"u-label h-7 shrink-0 tabular-nums",
											isActive ? "text-text" : "max-md:invisible",
										)}
									>
										<span className="absolute left-1/2 -translate-x-1/2">
											{item.count}
										</span>
									</span>
									<span style={{ flexGrow: rows - emptyRows }} />
								</span>
							</span>
							<span
								className={cn(
									"border-rule-strong u-label mt-1 block border-t pt-2",
									isActive && "text-text",
								)}
							>
								<span className="md:hidden">{formatMonth(item, "short").charAt(0)}</span>
								<span className="max-md:hidden">{formatMonth(item, "short")}</span>
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
