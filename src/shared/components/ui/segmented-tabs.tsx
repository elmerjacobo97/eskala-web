"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const TAB_SPRING = {
	type: "spring",
	stiffness: 380,
	damping: 30,
	mass: 0.85,
} as const;

export type SegmentedTabOption<T extends string> = {
	id: T;
	label: string;
};

export function segmentedTabId(panelId: string, tab: string) {
	return `${panelId}-tab-${tab}`;
}

/**
 * Accessible segmented tabs with a spring-animated sliding indicator.
 * Compatible with `LazyMotion features={domAnimation} strict`.
 */
export function SegmentedTabs<T extends string>({
	items,
	value,
	onChange,
	ariaLabel,
	panelId,
	className,
}: {
	items: readonly SegmentedTabOption<T>[];
	value: T;
	onChange: (value: T) => void;
	ariaLabel: string;
	/** Id of the `tabpanel` these tabs switch; label it with `segmentedTabId`. */
	panelId: string;
	className?: string;
}) {
	const prefersReduced = useReducedMotion();
	const [indicator, setIndicator] = useState({
		x: 0,
		width: 0,
		hasMeasured: false,
	});

	const containerRef = useRef<HTMLDivElement>(null);
	const tabRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});

	const measure = useCallback(
		(animate: boolean) => {
			const el = tabRefs.current[value];
			if (!el) return;
			setIndicator({
				x: el.offsetLeft - 4,
				width: el.offsetWidth,
				hasMeasured: animate,
			});
		},
		[value],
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
		onChange(nextItem.id);
		tabRefs.current[nextItem.id]?.focus();
	}

	return (
		<div
			ref={containerRef}
			role="tablist"
			aria-label={ariaLabel}
			className={cn(
				"border-rule bg-surface relative inline-flex rounded-lg border p-1",
				className,
			)}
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
					className="bg-accent-fill pointer-events-none absolute top-1 bottom-1 left-1 rounded-md"
				/>
			) : null}

			{items.map((item, index) => {
				const selected = item.id === value;
				return (
					<button
						key={item.id}
						ref={(el) => {
							tabRefs.current[item.id] = el;
						}}
						type="button"
						role="tab"
						id={segmentedTabId(panelId, item.id)}
						aria-controls={panelId}
						aria-selected={selected}
						tabIndex={selected ? 0 : -1}
						onClick={() => onChange(item.id)}
						onKeyDown={(event) => handleKeyDown(event, index)}
						className={cn(
							"u-meta relative z-10 cursor-pointer rounded-md px-3.5 py-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
							selected ? "text-on-accent" : "text-text-dim hover:text-text",
						)}
					>
						{item.label}
					</button>
				);
			})}
		</div>
	);
}
