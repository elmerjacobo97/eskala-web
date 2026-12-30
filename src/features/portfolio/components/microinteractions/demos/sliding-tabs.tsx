"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

export type SlidingTabItem = {
	id: string;
	label: string;
	caption: string;
};

const TAB_SPRING = {
	type: "spring",
	stiffness: 380,
	damping: 30,
	mass: 0.85,
} as const;

export function SlidingTabsDemo({
	tablistLabel,
	items,
}: {
	tablistLabel: string;
	items: readonly SlidingTabItem[];
}) {
	const prefersReduced = useReducedMotion();
	const [activeId, setActiveId] = useState(items[0]?.id ?? "");
	const [indicator, setIndicator] = useState({
		x: 0,
		width: 0,
		hasMeasured: false,
	});

	const containerRef = useRef<HTMLDivElement>(null);
	const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

	const measure = useCallback(
		(animate: boolean) => {
			const el = tabRefs.current[activeId];
			if (!el) return;
			setIndicator({
				x: el.offsetLeft - 4,
				width: el.offsetWidth,
				hasMeasured: animate,
			});
		},
		[activeId],
	);

	useLayoutEffect(() => {
		measure(indicator.width > 0);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [measure]);

	useEffect(() => {
		const node = containerRef.current;
		if (!node) return;
		const ro = new ResizeObserver(() => measure(false));
		ro.observe(node);
		return () => ro.disconnect();
	}, [measure]);

	const activeTab = items.find((item) => item.id === activeId) ?? items[0];

	function handleKeyDown(event: React.KeyboardEvent, index: number) {
		let nextIndex = index;
		if (event.key === "ArrowRight") nextIndex = (index + 1) % items.length;
		else if (event.key === "ArrowLeft")
			nextIndex = (index - 1 + items.length) % items.length;
		else if (event.key === "Home") nextIndex = 0;
		else if (event.key === "End") nextIndex = items.length - 1;
		else return;

		event.preventDefault();
		const nextItem = items[nextIndex];
		if (!nextItem) return;
		setActiveId(nextItem.id);
		tabRefs.current[nextItem.id]?.focus();
	}

	return (
		<div className="flex w-full max-w-xs flex-col items-center gap-3.5">
			<div
				ref={containerRef}
				role="tablist"
				aria-label={tablistLabel}
				className="border-rule bg-surface-inset relative inline-flex rounded-xl border p-1"
			>
				{indicator.width > 0 ? (
					<m.span
						aria-hidden
						initial={false}
						animate={{ x: indicator.x, width: indicator.width }}
						transition={
							prefersReduced || !indicator.hasMeasured
								? { duration: 0 }
								: TAB_SPRING
						}
						className="bg-accent-fill pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg"
					/>
				) : null}

				{items.map((item, index) => {
					const isActive = item.id === activeId;
					return (
						<button
							key={item.id}
							ref={(el) => {
								tabRefs.current[item.id] = el;
							}}
							type="button"
							role="tab"
							aria-selected={isActive}
							tabIndex={isActive ? 0 : -1}
							onClick={() => setActiveId(item.id)}
							onKeyDown={(event) => handleKeyDown(event, index)}
							className={cn(
								"u-meta relative z-10 cursor-pointer rounded-lg px-3.5 py-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
								isActive
									? "text-on-accent"
									: "text-text-dim hover:text-text",
							)}
						>
							{item.label}
						</button>
					);
				})}
			</div>

			{activeTab ? (
				<m.p
					key={activeTab.id}
					initial={prefersReduced ? false : { opacity: 0, y: 4 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.22, ease: MOTION_EASE }}
					className="text-body text-text-secondary text-center text-sm"
				>
					{activeTab.caption}
				</m.p>
			) : null}
		</div>
	);
}
