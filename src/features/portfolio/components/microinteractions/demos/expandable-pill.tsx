"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const ISLAND_SPRING = {
	type: "spring",
	stiffness: 380,
	damping: 34,
	mass: 0.8,
} as const;

export function ExpandablePillDemo({
	labels,
}: {
	labels: {
		status: string;
		eta: string;
		detail: string;
		steps: readonly string[];
	};
}) {
	const prefersReduced = useReducedMotion();
	const [expanded, setExpanded] = useState(false);

	return (
		<div className="flex h-[124px] items-center justify-center">
			<m.button
				type="button"
				aria-expanded={expanded}
				onClick={() => setExpanded((prev) => !prev)}
				onKeyDown={(event) => {
					if (event.key === "Escape" && expanded) {
						event.preventDefault();
						setExpanded(false);
					}
				}}
				initial={false}
				animate={{
					width: expanded ? 304 : 260,
					height: expanded ? 116 : 44,
				}}
				transition={prefersReduced ? { duration: 0 } : ISLAND_SPRING}
				className="border-rule bg-surface-inset hover:border-rule-strong flex cursor-pointer flex-col justify-start overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
			>
				<div className="flex h-6 w-full shrink-0 items-center justify-between gap-2">
					<span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
						<span className="relative flex size-2 shrink-0">
							{!prefersReduced ? (
								<span className="bg-accent-fill absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" />
							) : null}
							<span className="bg-accent-fill relative inline-flex size-2 rounded-full" />
						</span>
						<span className="u-label text-text">{labels.status}</span>
					</span>

					<span className="text-accent inline-flex shrink-0 items-center gap-1 font-mono text-[11px] whitespace-nowrap tabular-nums">
						<Package aria-hidden size={12} strokeWidth={1.75} />
						{labels.eta}
					</span>
				</div>

				<AnimatePresence initial={false}>
					{expanded ? (
						<m.div
							initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
							animate={{
								opacity: 1,
								y: 0,
								transition: {
									duration: 0.18,
									delay: prefersReduced ? 0 : 0.05,
									ease: MOTION_EASE,
								},
							}}
							exit={{
								opacity: 0,
								transition: { duration: 0.08, ease: "linear" },
							}}
							className="mt-2.5 w-[276px] shrink-0 space-y-2.5"
						>
							<p className="text-text-dim truncate text-[11px]">
								{labels.detail}
							</p>

							<div className="space-y-1.5">
								<div className="bg-rule h-1 w-full overflow-hidden rounded-full">
									<m.span
										initial={prefersReduced ? false : { scaleX: 0 }}
										animate={{ scaleX: 0.66 }}
										transition={{
											duration: 0.42,
											delay: prefersReduced ? 0 : 0.06,
											ease: MOTION_EASE,
										}}
										className="bg-accent-fill block h-full w-full origin-left rounded-full"
									/>
								</div>

								<div className="text-text-dim flex justify-between font-mono text-[10px]">
									{labels.steps.map((step, index) => (
										<span
											key={step}
											className={cn(index <= 1 && "text-accent")}
										>
											{step}
										</span>
									))}
								</div>
							</div>
						</m.div>
					) : null}
				</AnimatePresence>
			</m.button>
		</div>
	);
}
