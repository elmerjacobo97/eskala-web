"use client";

import { useState } from "react";

import type { Dictionary } from "@/shared/i18n/dictionary";
import { cn } from "@/shared/lib/cn";
import type { LanguageShare } from "../services/github";

const LANGUAGE_TONES = [
	"bg-accent-fill",
	"bg-text",
	"bg-text-dim",
	"bg-text-dim/70",
	"bg-text-dim/50",
	"bg-text-dim/30",
] as const;

/** One pixel per percentage point, so the strip can be counted. */
export function GithubLanguagesBar({
	totalRepos,
	items,
	labels,
	ofTotalShort,
}: {
	totalRepos: number;
	items: LanguageShare[];
	labels: Dictionary["about"]["activity"]["languages"];
	ofTotalShort: string;
}) {
	const [activeName, setActiveName] = useState<string | null>(null);
	const activeItem = items.find((item) => item.name === activeName);

	const displayName = (item: LanguageShare) =>
		item.isOther ? labels.other : item.name;
	const toneOf = (index: number) =>
		LANGUAGE_TONES[Math.min(index, LANGUAGE_TONES.length - 1)];
	const isDimmed = (item: LanguageShare) =>
		activeItem !== undefined && activeItem !== item;

	return (
		<div onMouseLeave={() => setActiveName(null)}>
			{/* Always two lines: the hover text is shorter and would change the height. */}
			<div className="space-y-1">
				<p className="u-meta text-text">{labels.label}</p>
				<p className="u-label truncate tabular-nums">
					{activeItem
						? `${displayName(activeItem)}: ${activeItem.count} ${ofTotalShort} ${totalRepos} ${labels.reposUnit}`
						: `${totalRepos} ${labels.reposUnit} · ${labels.pixelLegend}`}
				</p>
			</div>

			<div
				aria-hidden
				className="mt-4 grid grid-flow-col grid-rows-4 gap-[2px] sm:max-lg:grid-rows-2"
			>
				{items.flatMap((item, index) =>
					Array.from({ length: item.percentage }, (_, pixel) => (
						<span
							key={`${item.name}-${pixel}`}
							onMouseEnter={() => setActiveName(item.name)}
							className={cn(
								"aspect-square transition-opacity duration-200",
								toneOf(index),
								isDimmed(item) && "opacity-25",
							)}
						/>
					)),
				)}
			</div>

			<ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
				{items.map((item, index) => (
					<li
						key={item.name}
						onMouseEnter={() => setActiveName(item.name)}
						className={cn(
							"u-label flex items-center gap-2 transition-opacity duration-200",
							isDimmed(item) && "opacity-45",
						)}
					>
						<span aria-hidden className={cn("size-2.5", toneOf(index))} />
						<span className="text-text">{displayName(item)}</span>
						<span className="tabular-nums">{item.percentage}%</span>
					</li>
				))}
			</ul>
		</div>
	);
}
