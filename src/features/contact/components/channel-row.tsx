"use client";

import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Fragment } from "react";

import type { AnalyticsEvent } from "@/shared/lib/analytics";

/**
 * The channel first, its address below. On narrow screens an email wraps after
 * the `@` so the full address stays readable.
 *
 * `onActivateAction` turns the row into a button-like control that still
 * carries a real href, so it works without JS and on middle-click.
 * `onFollow` runs next to the normal navigation instead of replacing it.
 */
export function ChannelRow({
	label,
	value,
	href,
	icon: Icon,
	external,
	onActivateAction,
	onFollow,
	analyticsEvent,
	analyticsSource,
}: {
	label: string;
	value: string;
	href: string;
	icon?: LucideIcon;
	external?: boolean;
	onActivateAction?: () => void;
	onFollow?: () => void;
	analyticsEvent?: AnalyticsEvent;
	analyticsSource?: string;
}) {
	const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
		onFollow?.();
		if (!onActivateAction) return;
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
			return;
		e.preventDefault();
		onActivateAction();
	};

	return (
		<a
			href={href}
			onClick={handleClick}
			{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
			data-analytics-event={analyticsEvent}
			data-analytics-source={analyticsSource}
			className="group hover:text-accent flex items-center gap-4 py-4 transition-colors duration-200"
		>
			{Icon ? (
				<span className="bg-control text-text flex size-11 shrink-0 items-center justify-center rounded-lg">
					<Icon aria-hidden size={18} strokeWidth={1.75} />
				</span>
			) : null}
			<span className="min-w-0 flex-1">
				<span className="text-h3 block">{label}</span>
				<span className="text-meta text-text-secondary mt-0.5 block break-words">
					{value.split(/(?<=@)/).map((part, index) => (
						<Fragment key={part}>
							{index > 0 ? <wbr /> : null}
							{part}
						</Fragment>
					))}
				</span>
			</span>
			<ArrowUpRight
				aria-hidden
				size={18}
				strokeWidth={1.75}
				className="shrink-0 transition-transform duration-250 ease-(--ease-motion) group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1"
			/>
		</a>
	);
}
