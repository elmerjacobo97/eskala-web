"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const TOGGLE_SPRING = {
	type: "spring",
	stiffness: 380,
	damping: 30,
	mass: 0.85,
} as const;

export function RollingPriceDemo({
	labels,
}: {
	labels: {
		monthly: string;
		yearly: string;
		perMonth: string;
		saveBadge: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [yearly, setYearly] = useState(false);

	const amount = yearly ? 39 : 49;
	const direction = yearly ? -1 : 1;
	const digits = String(amount).split("");

	return (
		<div className="flex flex-col items-center gap-5 select-none">
			<div
				role="tablist"
				aria-label={`${labels.monthly} / ${labels.yearly}`}
				className="border-rule bg-surface-inset relative inline-grid grid-cols-2 rounded-xl border p-1"
			>
				<m.span
					aria-hidden
					initial={false}
					animate={{ x: yearly ? "100%" : "0%" }}
					transition={prefersReduced ? { duration: 0 } : TOGGLE_SPRING}
					className="bg-accent-fill pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg"
				/>

				<button
					type="button"
					role="tab"
					aria-selected={!yearly}
					onClick={() => setYearly(false)}
					className={cn(
						"u-label relative z-10 cursor-pointer px-3.5 py-2 whitespace-nowrap transition-colors duration-200",
						!yearly ? "text-on-accent" : "text-text-dim hover:text-text",
					)}
				>
					{labels.monthly}
				</button>

				<button
					type="button"
					role="tab"
					aria-selected={yearly}
					onClick={() => setYearly(true)}
					className={cn(
						"u-label relative z-10 cursor-pointer px-3.5 py-2 whitespace-nowrap transition-colors duration-200",
						yearly ? "text-on-accent" : "text-text-dim hover:text-text",
					)}
				>
					{labels.yearly} {labels.saveBadge}
				</button>
			</div>

			<div aria-live="polite" className="flex items-end">
				<span className="text-text-dim mr-0.5 self-start pt-1 font-mono text-lg leading-none">
					$
				</span>
				<span className="text-text inline-flex font-mono text-4xl leading-none font-bold tabular-nums">
					{digits.map((digit, index) => (
						<span
							key={index}
							className="relative inline-flex h-[1em] w-[1ch] items-center justify-center overflow-hidden"
						>
							<AnimatePresence mode="popLayout" initial={false}>
								<m.span
									key={digit}
									initial={
										prefersReduced
											? { opacity: 0 }
											: { y: `${direction * 100}%`, opacity: 0 }
									}
									animate={{ y: "0%", opacity: 1 }}
									exit={
										prefersReduced
											? { opacity: 0 }
											: { y: `${direction * -100}%`, opacity: 0 }
									}
									transition={{
										duration: 0.28,
										delay: prefersReduced ? 0 : index * 0.035,
										ease: MOTION_EASE,
									}}
								>
									{digit}
								</m.span>
							</AnimatePresence>
						</span>
					))}
				</span>
				<span className="text-text-dim ml-1.5 pb-1 font-mono text-xs leading-none">
					{labels.perMonth}
				</span>
			</div>
		</div>
	);
}
