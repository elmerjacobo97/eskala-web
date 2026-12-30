"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
	animate,
	m,
	useMotionValue,
	useTransform,
} from "framer-motion";

import { cn } from "@/shared/lib/cn";
import { useReducedMotion } from "@/shared/lib/use-reduced-motion";

const HANDLE_SIZE = 40;
const PADDING = 4;
const THRESHOLD = 0.82;
const RESET_MS = 1800;
const SNAP_SPRING = { type: "spring", stiffness: 420, damping: 28 } as const;

export function SlideToConfirmDemo({
	labels,
}: {
	labels: {
		idle: string;
		confirmed: string;
		ariaLabel: string;
	};
}) {
	const prefersReduced = useReducedMotion();
	const [confirmed, setConfirmed] = useState(false);

	const trackRef = useRef<HTMLDivElement>(null);
	const draggingRef = useRef(false);
	const startXRef = useRef(0);
	const maxTravelRef = useRef(208);
	const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const x = useMotionValue(0);
	const fillWidth = useTransform(x, (val) => val + HANDLE_SIZE + PADDING);
	const hintOpacity = useTransform(x, [0, 90], [1, 0]);

	useEffect(() => {
		return () => {
			if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
		};
	}, []);

	function getMaxTravel() {
		const width = trackRef.current?.offsetWidth ?? 260;
		const max = Math.max(0, width - HANDLE_SIZE - PADDING * 2);
		maxTravelRef.current = max;
		return max;
	}

	function triggerConfirm() {
		const max = getMaxTravel();
		setConfirmed(true);
		if (prefersReduced) x.set(max);
		else animate(x, max, SNAP_SPRING);

		if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
		resetTimerRef.current = setTimeout(() => {
			setConfirmed(false);
			if (prefersReduced) x.set(0);
			else animate(x, 0, SNAP_SPRING);
		}, RESET_MS);
	}

	function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
		if (confirmed) return;
		draggingRef.current = true;
		startXRef.current = event.clientX - x.get();
		getMaxTravel();
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
		if (!draggingRef.current || confirmed) return;
		const next = Math.max(
			0,
			Math.min(maxTravelRef.current, event.clientX - startXRef.current),
		);
		x.set(next);
	}

	function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
		if (!draggingRef.current) return;
		draggingRef.current = false;
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}

		const ratio = maxTravelRef.current > 0 ? x.get() / maxTravelRef.current : 0;
		if (ratio >= THRESHOLD) {
			triggerConfirm();
		} else if (prefersReduced) {
			x.set(0);
		} else {
			animate(x, 0, SNAP_SPRING);
		}
	}

	return (
		<div
			ref={trackRef}
			aria-live="polite"
			className={cn(
				"relative flex h-12 w-full max-w-[260px] items-center overflow-hidden rounded-xl border p-1 transition-colors duration-250 select-none",
				confirmed
					? "border-accent bg-accent-fill"
					: "border-rule bg-surface-inset",
			)}
		>
			{!confirmed ? (
				<m.div
					aria-hidden
					style={{ width: fillWidth }}
					className="bg-accent-fill/15 pointer-events-none absolute inset-y-0 left-0"
				/>
			) : null}

			{confirmed ? (
				<m.div
					initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={SNAP_SPRING}
					className="u-meta text-on-accent relative z-10 flex w-full items-center justify-center gap-2"
				>
					<Check aria-hidden size={15} strokeWidth={2.25} />
					<span>{labels.confirmed}</span>
				</m.div>
			) : (
				<>
					<m.span
						style={{ opacity: hintOpacity }}
						className="u-label text-text-dim pointer-events-none absolute inset-0 flex items-center justify-center pl-8"
					>
						{labels.idle}
					</m.span>

					<m.button
						type="button"
						aria-label={labels.ariaLabel}
						style={{ x }}
						onPointerDown={handlePointerDown}
						onPointerMove={handlePointerMove}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
						onKeyDown={(event) => {
							if (event.key === "Enter" || event.key === " ") {
								event.preventDefault();
								triggerConfirm();
							}
						}}
						className="bg-accent-fill text-on-accent relative z-10 flex size-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing"
					>
						<ArrowRight aria-hidden size={16} strokeWidth={2} />
					</m.button>
				</>
			)}
		</div>
	);
}
