"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { m } from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { MOTION_EASE } from "@/shared/lib/motion";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const HOLD_DURATION_MS = 1000;
const RESET_DELAY_MS = 1600;

export function HoldToConfirmDemo({
	labels,
}: {
	labels: {
		idle: string;
		holding: string;
		confirmed: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [progress, setProgress] = useState(0);
	const [holding, setHolding] = useState(false);
	const [confirmed, setConfirmed] = useState(false);

	const rafRef = useRef<number | null>(null);
	const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const startTimeRef = useRef(0);

	const cancelHold = useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
		setHolding(false);
		setProgress(0);
	}, []);

	const startHold = useCallback(() => {
		if (confirmed || rafRef.current !== null) return;
		setHolding(true);
		startTimeRef.current = performance.now();

		const tick = (now: number) => {
			const elapsed = now - startTimeRef.current;
			const next = Math.min(1, elapsed / HOLD_DURATION_MS);
			setProgress(next);

			if (next >= 1) {
				rafRef.current = null;
				setHolding(false);
				setConfirmed(true);

				if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
				resetTimerRef.current = setTimeout(() => {
					setConfirmed(false);
					setProgress(0);
				}, RESET_DELAY_MS);
				return;
			}

			rafRef.current = requestAnimationFrame(tick);
		};

		rafRef.current = requestAnimationFrame(tick);
	}, [confirmed]);

	useEffect(() => {
		return () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
			if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
		};
	}, []);

	const inverted = confirmed || progress > 0.52;
	const label = confirmed
		? labels.confirmed
		: holding
			? labels.holding
			: labels.idle;

	return (
		<m.button
			type="button"
			whileTap={prefersReduced ? undefined : { scale: 0.97 }}
			transition={{ duration: 0.16, ease: MOTION_EASE }}
			onPointerDown={startHold}
			onPointerUp={cancelHold}
			onPointerLeave={cancelHold}
			onPointerCancel={cancelHold}
			onKeyDown={(event) => {
				if ((event.key === " " || event.key === "Enter") && !event.repeat) {
					event.preventDefault();
					startHold();
				}
			}}
			onKeyUp={(event) => {
				if (event.key === " " || event.key === "Enter") {
					cancelHold();
				}
			}}
			aria-live="polite"
			className={cn(
				"u-meta relative inline-flex min-h-11 cursor-pointer select-none items-center justify-center overflow-hidden rounded-lg border px-5 py-3 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
				confirmed
					? "border-accent bg-accent-fill text-on-accent"
					: "border-rule-strong bg-surface-raised text-text hover:border-accent",
			)}
		>
			<span
				aria-hidden
				style={{
					transform: `scaleX(${confirmed ? 1 : progress})`,
					transition:
						holding || prefersReduced
							? "none"
							: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
				}}
				className="bg-accent-fill pointer-events-none absolute inset-0 origin-left"
			/>

			<span
				className={cn(
					"relative z-10 inline-flex items-center gap-2 transition-colors duration-150",
					inverted ? "text-on-accent" : "text-text",
				)}
			>
				{confirmed ? (
					<Check aria-hidden size={15} strokeWidth={2} />
				) : (
					<Trash2 aria-hidden size={15} strokeWidth={1.75} />
				)}
				<span>{label}</span>
			</span>
		</m.button>
	);
}
