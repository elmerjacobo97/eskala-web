"use client";

import { useState } from "react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const STACK_SPRING = {
	type: "spring",
	stiffness: 360,
	damping: 28,
	mass: 0.85,
} as const;

export type StackedCardItem = {
	id: string;
	title: string;
	meta: string;
	time: string;
};

export function StackedCardsDemo({
	labels,
}: {
	labels: {
		toggleLabel: string;
		items: readonly StackedCardItem[];
	};
}) {
	const prefersReduced = useReducedMotion();
	const [expanded, setExpanded] = useState(false);

	return (
		<button
			type="button"
			aria-expanded={expanded}
			aria-label={labels.toggleLabel}
			onClick={() => setExpanded((prev) => !prev)}
			onPointerEnter={(event) => {
				if (event.pointerType === "mouse") setExpanded(true);
			}}
			onPointerLeave={(event) => {
				if (event.pointerType === "mouse") setExpanded(false);
			}}
			className="relative h-[168px] w-full max-w-[264px] cursor-pointer rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4"
		>
			{labels.items.map((item, index) => {
				const y = expanded ? index * 58 : 50 + index * 9;
				const scale = expanded ? 1 : 1 - index * 0.06;
				const opacity = expanded ? 1 : 1 - index * 0.24;

				return (
					<m.div
						key={item.id}
						initial={false}
						animate={{ y, scale, opacity }}
						transition={prefersReduced ? { duration: 0 } : STACK_SPRING}
						style={{ zIndex: labels.items.length - index }}
						className="border-rule bg-surface-inset absolute inset-x-0 top-0 flex h-[50px] items-center justify-between gap-3 rounded-xl border px-3.5 shadow-md"
					>
						<div className="flex min-w-0 items-center gap-2.5">
							<span
								aria-hidden
								className={cn(
									"size-2 shrink-0 rounded-full",
									index === 0 ? "bg-accent-fill" : "bg-outline",
								)}
							/>
							<div className="min-w-0">
								<p className="u-label text-text truncate">{item.title}</p>
								<p className="text-text-dim mt-0.5 truncate text-[11px]">
									{item.meta}
								</p>
							</div>
						</div>
						<span className="text-text-dim shrink-0 font-mono text-[10px] tabular-nums">
							{item.time}
						</span>
					</m.div>
				);
			})}
		</button>
	);
}
