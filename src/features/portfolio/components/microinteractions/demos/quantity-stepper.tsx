"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const MAX_QTY = 9;

export function QuantityStepperDemo({
	labels,
}: {
	labels: {
		addLabel: string;
		decreaseLabel: string;
		removeLabel: string;
		increaseLabel: string;
		itemMeta: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [qty, setQty] = useState(0);
	const [direction, setDirection] = useState<1 | -1>(1);

	function update(next: number) {
		const clamped = Math.max(0, Math.min(MAX_QTY, next));
		setDirection(clamped >= qty ? 1 : -1);
		setQty(clamped);
	}

	return (
		<div className="flex flex-col items-center gap-2.5 select-none">
			<div
				className={cn(
					"relative h-11 w-[156px] overflow-hidden rounded-xl border transition-colors duration-200",
					qty > 0
						? "border-accent bg-surface-inset"
						: "border-accent bg-accent-fill",
				)}
			>
				<AnimatePresence mode="wait" initial={false}>
					{qty === 0 ? (
						<m.button
							key="add"
							type="button"
							onClick={() => update(1)}
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
							whileTap={prefersReduced ? undefined : { scale: 0.97 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="u-meta text-on-accent flex h-full w-full cursor-pointer items-center justify-center gap-2"
						>
							<Plus aria-hidden size={15} strokeWidth={2.25} />
							<span>{labels.addLabel}</span>
						</m.button>
					) : (
						<m.div
							key="stepper"
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
							transition={{ duration: 0.16, ease: MOTION_EASE }}
							className="grid h-full w-full grid-cols-[40px_1fr_40px] items-center px-1"
						>
							<m.button
								type="button"
								aria-label={
									qty === 1 ? labels.removeLabel : labels.decreaseLabel
								}
								onClick={() => update(qty - 1)}
								whileTap={prefersReduced ? undefined : { scale: 0.88 }}
								className="text-text-secondary hover:bg-surface-raised hover:text-accent flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150"
							>
								{qty === 1 ? (
									<Trash2 aria-hidden size={14} strokeWidth={1.75} />
								) : (
									<Minus aria-hidden size={14} strokeWidth={2} />
								)}
							</m.button>

							<span
								aria-live="polite"
								className="text-accent relative flex h-6 items-center justify-center overflow-hidden font-mono text-sm font-semibold tabular-nums"
							>
								<AnimatePresence
									mode="popLayout"
									initial={false}
									custom={direction}
								>
									<m.span
										key={qty}
										initial={
											prefersReduced
												? { opacity: 0 }
												: { opacity: 0, y: direction * 12 }
										}
										animate={{ opacity: 1, y: 0 }}
										exit={
											prefersReduced
												? { opacity: 0 }
												: { opacity: 0, y: direction * -12 }
										}
										transition={{ duration: 0.18, ease: MOTION_EASE }}
									>
										{qty}
									</m.span>
								</AnimatePresence>
							</span>

							<m.button
								type="button"
								aria-label={labels.increaseLabel}
								disabled={qty >= MAX_QTY}
								onClick={() => update(qty + 1)}
								whileTap={
									qty < MAX_QTY && !prefersReduced
										? { scale: 0.88 }
										: undefined
								}
								className="text-text-secondary hover:bg-surface-raised hover:text-accent flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35"
							>
								<Plus aria-hidden size={14} strokeWidth={2} />
							</m.button>
						</m.div>
					)}
				</AnimatePresence>
			</div>

			<span className="text-text-dim font-mono text-[11px]">
				{labels.itemMeta}
			</span>
		</div>
	);
}
