"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { ArrowLink } from "@/shared/components/ui/arrow-link";
import { SegmentedTabs } from "@/shared/components/ui/segmented-tabs";
import type { Locale } from "@/shared/i18n/config";
import type { Dictionary } from "@/shared/i18n/dictionary";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";
import type { GithubActivityData } from "../services/github";
import { GithubContributionChart } from "./github-contribution-chart";
import { GithubLanguagesBar } from "./github-languages-bar";
import { GithubMonthlyChart } from "./github-monthly-chart";

type ChartView = "trend" | "calendar";

export function GithubActivityPanel({
	data,
	profileUrl,
	locale,
	dict,
}: {
	data: GithubActivityData;
	profileUrl?: string;
	locale: Locale;
	dict: Dictionary["about"]["activity"];
}) {
	const [view, setView] = useState<ChartView>("trend");
	const reduced = useReducedMotion();

	const peakLabel = useMemo(() => {
		const date = new Date(
			Date.UTC(data.stats.peakMonth.year, data.stats.peakMonth.month - 1, 1),
		);
		const raw = new Intl.DateTimeFormat(locale, {
			month: "short",
			year: "2-digit",
			timeZone: "UTC",
		})
			.format(date)
			.replace(/\.$/, "");
		return raw.charAt(0).toUpperCase() + raw.slice(1);
	}, [data.stats.peakMonth, locale]);

	const kpis = [
		{
			label: dict.stats.activeDays,
			value: String(data.stats.activeDays),
		},
		{
			label: dict.stats.bestStreak,
			value: `${data.stats.bestStreak} ${dict.stats.daysUnit}`,
		},
		{
			label: dict.stats.peakMonth,
			value: `${peakLabel} · ${data.stats.peakMonth.count}`,
		},
	];

	return (
		<div className="border-rule bg-surface-inset relative overflow-hidden rounded-2xl border p-6 sm:p-8 lg:p-10">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<h3 className="text-h3">{dict.label}</h3>
					<p className="text-text-secondary mt-3 flex flex-wrap items-baseline gap-x-3">
						<span className="text-h2 u-wide text-text">{data.stats.total}</span>
						{dict.summary}
					</p>
				</div>

				<SegmentedTabs
					ariaLabel={dict.label}
					value={view}
					onChange={setView}
					items={[
						{ id: "trend", label: dict.tabs.trend },
						{ id: "calendar", label: dict.tabs.calendar },
					]}
				/>
			</div>

			<div className="mt-10">
				<AnimatePresence mode="wait" initial={false}>
					<m.div
						key={view}
						initial={reduced ? false : { opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
						transition={{ duration: 0.22, ease: MOTION_EASE }}
					>
						{view === "trend" ? (
							<GithubMonthlyChart
								monthly={data.monthly}
								peakKey={data.stats.peakMonth.key}
								totalContributions={data.stats.total}
								locale={locale}
								labels={dict.chart}
							/>
						) : (
							<GithubContributionChart
								days={data.days}
								firstWeekday={data.firstWeekday}
								weeks={data.weeks}
								locale={locale}
								labels={dict.chart}
							/>
						)}
					</m.div>
				</AnimatePresence>
			</div>

			<dl className="border-rule divide-rule mt-10 grid divide-y border-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
				{kpis.map((kpi) => (
					<div
						key={kpi.label}
						className="flex items-baseline justify-between gap-4 py-4 sm:flex-col sm:justify-start sm:gap-1 sm:px-6 sm:first:pl-0"
					>
						<dt className="u-label">{kpi.label}</dt>
						<dd className="text-h3 text-text tabular-nums">{kpi.value}</dd>
					</div>
				))}
			</dl>

			<div className="mt-10 flex flex-col gap-8">
			{data.languages && (
				<GithubLanguagesBar
					totalRepos={data.languages.totalRepos}
					items={data.languages.items}
					labels={dict.languages}
					ofTotalShort={dict.chart.ofTotalShort}
				/>
			)}

			{profileUrl && (
				<ArrowLink href={profileUrl} external tone="soft" className="self-start">
					{dict.cta}
				</ArrowLink>
			)}
			</div>
		</div>
	);
}
