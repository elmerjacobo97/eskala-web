"use client";

import { useId, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const SPARKS = [
	{ id: 0, x: -10, y: -14 },
	{ id: 1, x: 0, y: -18 },
	{ id: 2, x: 10, y: -14 },
] as const;

export function BookmarkSaveDemo({
	labels,
}: {
	labels: {
		idle: string;
		saved: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const clipId = useId();
	const [saved, setSaved] = useState(false);
	const [burstKey, setBurstKey] = useState(0);

	function toggle() {
		setSaved((prev) => {
			const next = !prev;
			if (next) setBurstKey((key) => key + 1);
			return next;
		});
	}

	return (
		<m.button
			type="button"
			onClick={toggle}
			aria-pressed={saved}
			aria-live="polite"
			whileTap={prefersReduced ? undefined : { scale: 0.96 }}
			transition={{ duration: 0.14, ease: MOTION_EASE }}
			className={cn(
				"u-meta relative inline-flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-lg border px-4 transition-colors duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2",
				saved
					? "border-accent bg-surface-raised text-accent"
					: "border-rule-strong bg-surface-raised text-text hover:border-accent/70",
			)}
		>
			<span className="relative inline-flex size-4 shrink-0 items-center justify-center">
				{!prefersReduced && saved && burstKey > 0 ? (
					<span
						key={burstKey}
						aria-hidden
						className="pointer-events-none absolute inset-0 flex items-center justify-center"
					>
						{SPARKS.map((spark) => (
							<m.span
								key={spark.id}
								initial={{ x: 0, y: -2, scale: 0, opacity: 1 }}
								animate={{
									x: spark.x,
									y: spark.y,
									scale: [0, 1, 0],
									opacity: [1, 1, 0],
								}}
								transition={{ duration: 0.42, ease: MOTION_EASE }}
								className="bg-accent-fill absolute size-1 rounded-full"
							/>
						))}
					</span>
				) : null}

				<m.svg
					aria-hidden
					viewBox="0 0 24 24"
					className="size-4 overflow-visible"
					animate={
						prefersReduced
							? undefined
							: saved
								? { y: [0, 2.5, -1.5, 0], scale: [1, 0.92, 1.12, 1] }
								: { y: 0, scale: 1 }
					}
					transition={{ duration: 0.34, ease: MOTION_EASE }}
				>
					<defs>
						<clipPath id={clipId}>
							<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
						</clipPath>
					</defs>

					<g clipPath={`url(#${clipId})`}>
						<m.rect
							x="0"
							y="0"
							width="24"
							fill="currentColor"
							initial={false}
							animate={{ height: saved ? 24 : 0 }}
							transition={
								prefersReduced
									? { duration: 0 }
									: { duration: 0.26, ease: MOTION_EASE }
							}
						/>
					</g>

					<path
						d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.9"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</m.svg>
			</span>

			<span className="relative inline-grid h-5 items-center overflow-hidden">
				<span
					aria-hidden
					className="invisible col-start-1 row-start-1 whitespace-nowrap"
				>
					{labels.idle}
				</span>
				<span
					aria-hidden
					className="invisible col-start-1 row-start-1 whitespace-nowrap"
				>
					{labels.saved}
				</span>
				<AnimatePresence initial={false}>
					<m.span
						key={saved ? "saved" : "idle"}
						initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
						transition={{ duration: 0.2, ease: MOTION_EASE }}
						className="col-start-1 row-start-1 text-left whitespace-nowrap"
					>
						{saved ? labels.saved : labels.idle}
					</m.span>
				</AnimatePresence>
			</span>
		</m.button>
	);
}
